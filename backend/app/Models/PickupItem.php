<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class PickupItem extends Model {
    protected $fillable = ['warehouse_pickup_id','product_id','quantity'];
    public function pickup(){ return $this->belongsTo(WarehousePickup::class,'warehouse_pickup_id'); }
    public function product(){ return $this->belongsTo(Product::class); }
}
