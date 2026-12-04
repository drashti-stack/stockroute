<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeliveryItem;
use App\Models\PickupItem;
use App\Models\Product;
use App\Models\Shop;
use App\Models\ShopDelivery;
use App\Models\WarehousePickup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    public function dashboard()
    {
        $today = today()->format('Y-m-d');
        $from = today()->subDays(6)->format('Y-m-d');

        $pickedToday = (int) PickupItem::query()
            ->whereHas('pickup', fn ($q) => $q->whereDate('pickup_date', $today))
            ->sum('quantity');

        $deliveredToday = (int) DeliveryItem::query()
            ->whereHas('delivery', fn ($q) => $q->whereDate('delivery_date', $today))
            ->sum('quantity');

        $deliveryAgg = ShopDelivery::query()
            ->whereDate('delivery_date', $today)
            ->selectRaw('COUNT(*) as deliveries_count')
            ->selectRaw('COUNT(DISTINCT shop_id) as shops_visited')
            ->selectRaw('COALESCE(SUM(cash_amount), 0) as cash_sum')
            ->selectRaw('COALESCE(SUM(online_amount), 0) as online_sum')
            ->first();

        $pickedByProduct = PickupItem::query()
            ->select('product_id', DB::raw('SUM(quantity) as qty'))
            ->whereHas('pickup', fn ($q) => $q->whereDate('pickup_date', $today))
            ->groupBy('product_id')
            ->pluck('qty', 'product_id');

        $deliveredByProduct = DeliveryItem::query()
            ->select('product_id', DB::raw('SUM(quantity) as qty'))
            ->whereHas('delivery', fn ($q) => $q->whereDate('delivery_date', $today))
            ->groupBy('product_id')
            ->pluck('qty', 'product_id');

        $pickedTotalByProduct = PickupItem::query()
            ->select('product_id', DB::raw('SUM(quantity) as qty'))
            ->groupBy('product_id')
            ->pluck('qty', 'product_id');

        $deliveredTotalByProduct = DeliveryItem::query()
            ->select('product_id', DB::raw('SUM(quantity) as qty'))
            ->groupBy('product_id')
            ->pluck('qty', 'product_id');

        $byProduct = Product::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(function ($p) use ($pickedByProduct, $deliveredByProduct, $pickedTotalByProduct, $deliveredTotalByProduct) {
                $picked = (int) ($pickedByProduct[$p->id] ?? 0);
                $delivered = (int) ($deliveredByProduct[$p->id] ?? 0);
                $allPicked = (int) ($pickedTotalByProduct[$p->id] ?? 0);
                $allDelivered = (int) ($deliveredTotalByProduct[$p->id] ?? 0);

                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'unit' => $p->unit,
                    'emoji' => $p->emoji,
                    'color' => $p->color,
                    'picked_today' => $picked,
                    'delivered_today' => $delivered,
                    'remaining_today' => max(0, $picked - $delivered),
                    'picked_total' => $allPicked,
                    'delivered_total' => $allDelivered,
                    'in_truck' => max(0, $allPicked - $allDelivered),
                ];
            });

        $deliveryTrend = ShopDelivery::query()
            ->whereBetween('delivery_date', [$from, $today])
            ->selectRaw('delivery_date::date as day')
            ->selectRaw('COUNT(*) as deliveries')
            ->selectRaw('COALESCE(SUM(cash_amount), 0) as cash')
            ->selectRaw('COALESCE(SUM(online_amount), 0) as online')
            ->groupBy('day')
            ->get()
            ->keyBy(fn ($row) => (string) $row->day);

        $pickedTrend = PickupItem::query()
            ->join('warehouse_pickups', 'warehouse_pickups.id', '=', 'pickup_items.warehouse_pickup_id')
            ->whereBetween('warehouse_pickups.pickup_date', [$from, $today])
            ->selectRaw('warehouse_pickups.pickup_date::date as day')
            ->selectRaw('COALESCE(SUM(pickup_items.quantity), 0) as qty')
            ->groupBy('day')
            ->pluck('qty', 'day');

        $deliveredTrend = DeliveryItem::query()
            ->join('shop_deliveries', 'shop_deliveries.id', '=', 'delivery_items.shop_delivery_id')
            ->whereBetween('shop_deliveries.delivery_date', [$from, $today])
            ->selectRaw('shop_deliveries.delivery_date::date as day')
            ->selectRaw('COALESCE(SUM(delivery_items.quantity), 0) as qty')
            ->groupBy('day')
            ->pluck('qty', 'day');

        $trend = collect(range(6, 0))->map(function ($daysAgo) use ($deliveryTrend, $pickedTrend, $deliveredTrend) {
            $date = today()->subDays($daysAgo);
            $key = $date->format('Y-m-d');
            $row = $deliveryTrend[$key] ?? null;

            return [
                'date' => $key,
                'label' => $date->format('D'),
                'cash' => (int) ($row->cash ?? 0),
                'online' => (int) ($row->online ?? 0),
                'deliveries' => (int) ($row->deliveries ?? 0),
                'picked' => (int) ($pickedTrend[$key] ?? 0),
                'delivered' => (int) ($deliveredTrend[$key] ?? 0),
            ];
        });

        $cash = (int) ($deliveryAgg->cash_sum ?? 0);
        $online = (int) ($deliveryAgg->online_sum ?? 0);

        return [
            'date' => $today,
            'total_picked_today' => $pickedToday,
            'total_delivered_today' => $deliveredToday,
            'remaining_on_truck_today' => max(0, $pickedToday - $deliveredToday),
            'shop_deliveries_today' => (int) ($deliveryAgg->deliveries_count ?? 0),
            'shops_visited_today' => (int) ($deliveryAgg->shops_visited ?? 0),
            'cash_received_today' => $cash,
            'online_received_today' => $online,
            'total_collection_today' => $cash + $online,
            'counts' => [
                'products' => Product::where('is_active', true)->count(),
                'shops' => Shop::where('is_active', true)->count(),
                'pickups_today' => WarehousePickup::whereDate('pickup_date', $today)->count(),
                'pickups_total' => WarehousePickup::count(),
                'deliveries_total' => ShopDelivery::count(),
            ],
            'by_product' => $byProduct,
            'trend' => $trend,
            'recent_pickups' => WarehousePickup::with(['truck', 'driver', 'items.product'])
                ->latest('pickup_date')->latest('id')->take(5)->get(),
            'recent_deliveries' => ShopDelivery::with(['shop', 'items.product'])
                ->latest('delivery_date')->latest('id')->take(6)->get(),
        ];
    }

    public function dailyReport(Request $r)
    {
        $date = $r->query('date', today()->format('Y-m-d'));
        $products = Product::where('is_active', true)->orderBy('id')->get();
        $deliveries = ShopDelivery::with(['shop', 'items.product'])->whereDate('delivery_date', $date)->get();
        $rows = $deliveries->groupBy('shop_id')->map(function ($group) use ($products) {
            $first = $group->first();
            $quantities = [];
            foreach ($products as $p) {
                $quantities[$p->id] = (int) $group->flatMap->items->where('product_id', $p->id)->sum('quantity');
            }

            return [
                'shop_id' => $first->shop_id,
                'shop' => $first->shop,
                'quantities' => $quantities,
                'total_quantity' => (int) $group->flatMap->items->sum('quantity'),
                'cash' => (int) $group->sum('cash_amount'),
                'online' => (int) $group->sum('online_amount'),
                'total' => (int) $group->sum('cash_amount') + (int) $group->sum('online_amount'),
                'deliveries' => $group->count(),
            ];
        })->values()->sortBy(fn ($x) => $x['shop']['name'] ?? '')->values();

        $totals = [
            'quantities' => [],
            'total_quantity' => (int) $deliveries->flatMap->items->sum('quantity'),
            'cash' => (int) $deliveries->sum('cash_amount'),
            'online' => (int) $deliveries->sum('online_amount'),
        ];
        $totals['total'] = $totals['cash'] + $totals['online'];
        foreach ($products as $p) {
            $totals['quantities'][$p->id] = (int) $deliveries->flatMap->items->where('product_id', $p->id)->sum('quantity');
        }

        $picked = WarehousePickup::with(['truck', 'driver', 'items.product'])->whereDate('pickup_date', $date)->get();

        return [
            'date' => $date,
            'products' => $products,
            'rows' => $rows,
            'totals' => $totals,
            'pickups' => $picked,
            'total_picked' => (int) $picked->flatMap->items->sum('quantity'),
            'deliveries_count' => $deliveries->count(),
        ];
    }
}
