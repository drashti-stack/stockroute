<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class WarehousePickup extends Model {
    protected $fillable = ['truck_id','driver_id','pickup_date','notes'];
    protected $casts = ['pickup_date'=>'date:Y-m-d'];
    protected $appends = ['total_quantity'];
    public function truck(){ return $this->belongsTo(Truck::class); }
    public function driver(){ return $this->belongsTo(Driver::class); }
    public function items(){ return $this->hasMany(PickupItem::class); }
    public function deliveries(){ return $this->hasMany(ShopDelivery::class); }
    public function getTotalQuantityAttribute(){ return (int) $this->items->sum('quantity'); }
}
