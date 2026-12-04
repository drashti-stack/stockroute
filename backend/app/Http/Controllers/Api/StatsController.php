<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\{Product,Shop,WarehousePickup,ShopDelivery,PickupItem,DeliveryItem};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller {
    public function dashboard(){
        $today=today();
        $pickedToday=(int) PickupItem::whereHas('pickup',fn($q)=>$q->whereDate('pickup_date',$today))->sum('quantity');
        $deliveredToday=(int) DeliveryItem::whereHas('delivery',fn($q)=>$q->whereDate('delivery_date',$today))->sum('quantity');
        $deliveriesToday=ShopDelivery::whereDate('delivery_date',$today);
        $byProduct=Product::where('is_active',true)->get()->map(function($p) use($today){
            $picked=(int) PickupItem::where('product_id',$p->id)->whereHas('pickup',fn($q)=>$q->whereDate('pickup_date',$today))->sum('quantity');
            $delivered=(int) DeliveryItem::where('product_id',$p->id)->whereHas('delivery',fn($q)=>$q->whereDate('delivery_date',$today))->sum('quantity');
            $allPicked=(int) PickupItem::where('product_id',$p->id)->sum('quantity');
            $allDelivered=(int) DeliveryItem::where('product_id',$p->id)->sum('quantity');
            return ['id'=>$p->id,'name'=>$p->name,'unit'=>$p->unit,'emoji'=>$p->emoji,'color'=>$p->color,
                'picked_today'=>$picked,'delivered_today'=>$delivered,'remaining_today'=>max(0,$picked-$delivered),
                'picked_total'=>$allPicked,'delivered_total'=>$allDelivered,'in_truck'=>max(0,$allPicked-$allDelivered)];
        });
        $trend=collect(range(6,0))->map(function($daysAgo){
            $date=today()->subDays($daysAgo);
            $d=ShopDelivery::whereDate('delivery_date',$date);
            return ['date'=>$date->format('Y-m-d'),'label'=>$date->format('D'),
                'cash'=>(int)(clone $d)->sum('cash_amount'),'online'=>(int)(clone $d)->sum('online_amount'),
                'deliveries'=>(int)(clone $d)->count(),
                'picked'=>(int) PickupItem::whereHas('pickup',fn($q)=>$q->whereDate('pickup_date',$date))->sum('quantity'),
                'delivered'=>(int) DeliveryItem::whereHas('delivery',fn($q)=>$q->whereDate('delivery_date',$date))->sum('quantity')];
        });
        return [
            'date'=>$today->format('Y-m-d'),
            'total_picked_today'=>$pickedToday,
            'total_delivered_today'=>$deliveredToday,
            'remaining_on_truck_today'=>max(0,$pickedToday-$deliveredToday),
            'shop_deliveries_today'=>(int)(clone $deliveriesToday)->count(),
            'shops_visited_today'=>(int)(clone $deliveriesToday)->distinct('shop_id')->count('shop_id'),
            'cash_received_today'=>(int)(clone $deliveriesToday)->sum('cash_amount'),
            'online_received_today'=>(int)(clone $deliveriesToday)->sum('online_amount'),
            'total_collection_today'=>(int)(clone $deliveriesToday)->sum('cash_amount')+(int)(clone $deliveriesToday)->sum('online_amount'),
            'counts'=>['products'=>Product::where('is_active',true)->count(),'shops'=>Shop::where('is_active',true)->count(),
                'pickups_today'=>WarehousePickup::whereDate('pickup_date',$today)->count(),'pickups_total'=>WarehousePickup::count(),'deliveries_total'=>ShopDelivery::count()],
            'by_product'=>$byProduct,'trend'=>$trend,
            'recent_pickups'=>WarehousePickup::with(['truck','driver','items.product'])->latest('pickup_date')->latest('id')->take(5)->get(),
            'recent_deliveries'=>ShopDelivery::with(['shop','items.product'])->latest('delivery_date')->latest('id')->take(6)->get(),
        ];
    }

    public function dailyReport(Request $r){
        $date=$r->query('date', today()->format('Y-m-d'));
        $products=Product::where('is_active',true)->orderBy('id')->get();
        $deliveries=ShopDelivery::with(['shop','items.product'])->whereDate('delivery_date',$date)->get();
        $rows=$deliveries->groupBy('shop_id')->map(function($group) use($products){
            $first=$group->first(); $quantities=[];
            foreach($products as $p) $quantities[$p->id]=(int)$group->flatMap->items->where('product_id',$p->id)->sum('quantity');
            return ['shop_id'=>$first->shop_id,'shop'=>$first->shop,'quantities'=>$quantities,
                'total_quantity'=>(int)$group->flatMap->items->sum('quantity'),
                'cash'=>(int)$group->sum('cash_amount'),'online'=>(int)$group->sum('online_amount'),
                'total'=>(int)$group->sum('cash_amount')+(int)$group->sum('online_amount'),'deliveries'=>$group->count()];
        })->values()->sortBy(fn($x)=>$x['shop']['name']??'')->values();
        $totals=['quantities'=>[],'total_quantity'=>(int)$deliveries->flatMap->items->sum('quantity'),
            'cash'=>(int)$deliveries->sum('cash_amount'),'online'=>(int)$deliveries->sum('online_amount')];
        $totals['total']=$totals['cash']+$totals['online'];
        foreach($products as $p) $totals['quantities'][$p->id]=(int)$deliveries->flatMap->items->where('product_id',$p->id)->sum('quantity');
        $picked=WarehousePickup::with(['truck','driver','items.product'])->whereDate('pickup_date',$date)->get();
        return ['date'=>$date,'products'=>$products,'rows'=>$rows,'totals'=>$totals,
            'pickups'=>$picked,'total_picked'=>(int)$picked->flatMap->items->sum('quantity'),
            'deliveries_count'=>$deliveries->count()];
    }
}
