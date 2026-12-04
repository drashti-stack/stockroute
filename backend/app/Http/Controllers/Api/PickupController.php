<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\WarehousePickup;
use Illuminate\Http\Request;

class PickupController extends Controller {
    public function index(Request $r){
        $q=WarehousePickup::with(['truck','driver','items.product'])->latest('pickup_date')->latest('id');
        if($r->query('date')) $q->whereDate('pickup_date',$r->query('date'));
        if($r->query('today')) $q->whereDate('pickup_date',today());
        return $q->paginate($r->query('per_page',50));
    }
    public function store(Request $r){
        $d=$r->validate([
            'truck_id'=>'required|exists:trucks,id','driver_id'=>'required|exists:drivers,id',
            'pickup_date'=>'required|date','notes'=>'nullable|string',
            'items'=>'required|array|min:1','items.*.product_id'=>'required|exists:products,id','items.*.quantity'=>'required|integer|min:0',
        ]);
        $items=collect($d['items'])->filter(fn($i)=>$i['quantity']>0)->values();
        if($items->isEmpty()) return response()->json(['message'=>'Enter quantity for at least one product.','errors'=>['items'=>['Enter quantity for at least one product.']]],422);
        $p=WarehousePickup::create(collect($d)->except('items')->toArray());
        foreach($items as $i) $p->items()->create($i);
        return response()->json($p->load(['truck','driver','items.product']),201);
    }
    public function show(WarehousePickup $pickup){ return $pickup->load(['truck','driver','items.product','deliveries.shop','deliveries.items.product']); }
    public function update(Request $r, WarehousePickup $pickup){
        $d=$r->validate([
            'truck_id'=>'sometimes|exists:trucks,id','driver_id'=>'sometimes|exists:drivers,id',
            'pickup_date'=>'sometimes|date','notes'=>'nullable|string',
            'items'=>'sometimes|array','items.*.product_id'=>'required_with:items|exists:products,id','items.*.quantity'=>'required_with:items|integer|min:0',
        ]);
        $pickup->update(collect($d)->except('items')->toArray());
        if(isset($d['items'])){
            $pickup->items()->delete();
            foreach(collect($d['items'])->filter(fn($i)=>$i['quantity']>0) as $i) $pickup->items()->create($i);
        }
        return $pickup->load(['truck','driver','items.product']);
    }
    public function destroy(WarehousePickup $pickup){ $pickup->delete(); return response()->json(['message'=>'Pickup deleted']); }
}
