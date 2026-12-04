<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\{Product,Truck,Driver,Shop};
use Illuminate\Http\Request;

class MasterController extends Controller {
    // Products
    public function products(){ return Product::orderBy('id')->get(); }
    public function storeProduct(Request $r){
        $d=$r->validate(['name'=>'required|string|max:120','unit'=>'nullable|string|max:40','emoji'=>'nullable|string|max:10','color'=>'nullable|string|max:20','is_active'=>'boolean']);
        return response()->json(Product::create($d),201);
    }
    public function updateProduct(Request $r, Product $product){
        $d=$r->validate(['name'=>'sometimes|string|max:120','unit'=>'nullable|string|max:40','emoji'=>'nullable|string|max:10','color'=>'nullable|string|max:20','is_active'=>'boolean']);
        $product->update($d); return $product;
    }
    public function destroyProduct(Product $product){ $product->delete(); return response()->json(['message'=>'Deleted']); }

    // Trucks
    public function trucks(){ return Truck::withCount('pickups')->orderBy('id')->get(); }
    public function storeTruck(Request $r){
        $d=$r->validate(['name'=>'required|string|max:120','number_plate'=>'required|string|max:40|unique:trucks,number_plate','capacity'=>'nullable|string|max:60','is_active'=>'boolean']);
        return response()->json(Truck::create($d),201);
    }
    public function updateTruck(Request $r, Truck $truck){
        $d=$r->validate(['name'=>'sometimes|string|max:120','number_plate'=>'sometimes|string|max:40|unique:trucks,number_plate,'.$truck->id,'capacity'=>'nullable|string|max:60','is_active'=>'boolean']);
        $truck->update($d); return $truck;
    }
    public function destroyTruck(Truck $truck){ $truck->delete(); return response()->json(['message'=>'Deleted']); }

    // Drivers
    public function drivers(){ return Driver::withCount('pickups')->orderBy('id')->get(); }
    public function storeDriver(Request $r){
        $d=$r->validate(['name'=>'required|string|max:120','phone'=>'nullable|string|max:30','license_no'=>'nullable|string|max:60','is_active'=>'boolean']);
        return response()->json(Driver::create($d),201);
    }
    public function updateDriver(Request $r, Driver $driver){
        $d=$r->validate(['name'=>'sometimes|string|max:120','phone'=>'nullable|string|max:30','license_no'=>'nullable|string|max:60','is_active'=>'boolean']);
        $driver->update($d); return $driver;
    }
    public function destroyDriver(Driver $driver){ $driver->delete(); return response()->json(['message'=>'Deleted']); }

    // Shops
    public function shops(Request $r){
        $q=Shop::withCount('deliveries')->withSum('deliveries as total_cash','cash_amount')->withSum('deliveries as total_online','online_amount')->orderBy('name');
        if($s=$r->query('search')) $q->where(fn($x)=>$x->where('name','like',"%$s%")->orWhere('area','like',"%$s%"));
        return $q->get();
    }
    public function storeShop(Request $r){
        $d=$r->validate(['name'=>'required|string|max:150','area'=>'nullable|string|max:120','is_active'=>'boolean']);
        return response()->json(Shop::create($d),201);
    }
    public function updateShop(Request $r, Shop $shop){
        $d=$r->validate(['name'=>'sometimes|string|max:150','area'=>'nullable|string|max:120','is_active'=>'boolean']);
        $shop->update($d); return $shop;
    }
    public function destroyShop(Shop $shop){ $shop->delete(); return response()->json(['message'=>'Deleted']); }
}
