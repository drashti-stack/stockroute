<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\ShopDelivery;
use Illuminate\Http\Request;

class DeliveryController extends Controller {
    public function index(Request $r){
        $q=ShopDelivery::with(['shop','pickup.truck','pickup.driver','items.product'])->latest('delivery_date')->latest('id');
        if($r->query('date')) $q->whereDate('delivery_date',$r->query('date'));
        if($r->query('today')) $q->whereDate('delivery_date',today());
        if($r->query('shop_id')) $q->where('shop_id',$r->query('shop_id'));
        return $q->paginate($r->query('per_page',50));
    }
    public function store(Request $r){
        $d=$r->validate([
            'shop_id'=>'required|exists:shops,id','warehouse_pickup_id'=>'nullable|exists:warehouse_pickups,id',
            'delivery_date'=>'required|date','cash_amount'=>'nullable|integer|min:0','online_amount'=>'nullable|integer|min:0','notes'=>'nullable|string',
            'items'=>'required|array|min:1','items.*.product_id'=>'required|exists:products,id','items.*.quantity'=>'required|integer|min:0',
        ]);
        $items=collect($d['items'])->filter(fn($i)=>$i['quantity']>0)->values();
        if($items->isEmpty()) return response()->json(['message'=>'Enter quantity for at least one product.','errors'=>['items'=>['Enter quantity for at least one product.']]],422);
        $d['cash_amount']=$d['cash_amount']??0; $d['online_amount']=$d['online_amount']??0;
        $del=ShopDelivery::create(collect($d)->except('items')->toArray());
        foreach($items as $i) $del->items()->create($i);
        return response()->json($del->load(['shop','pickup.truck','pickup.driver','items.product']),201);
    }
    public function show(ShopDelivery $delivery){ return $delivery->load(['shop','pickup.truck','pickup.driver','items.product']); }
    public function update(Request $r, ShopDelivery $delivery){
        $d=$r->validate([
            'shop_id'=>'sometimes|exists:shops,id','warehouse_pickup_id'=>'nullable|exists:warehouse_pickups,id',
            'delivery_date'=>'sometimes|date','cash_amount'=>'sometimes|integer|min:0','online_amount'=>'sometimes|integer|min:0','notes'=>'nullable|string',
            'items'=>'sometimes|array','items.*.product_id'=>'required_with:items|exists:products,id','items.*.quantity'=>'required_with:items|integer|min:0',
        ]);
        $delivery->update(collect($d)->except('items')->toArray());
        if(isset($d['items'])){
            $delivery->items()->delete();
            foreach(collect($d['items'])->filter(fn($i)=>$i['quantity']>0) as $i) $delivery->items()->create($i);
        }
        return $delivery->load(['shop','pickup.truck','pickup.driver','items.product']);
    }
    public function destroy(ShopDelivery $delivery){ $delivery->delete(); return response()->json(['message'=>'Delivery deleted']); }
}
