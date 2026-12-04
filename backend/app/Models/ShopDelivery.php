<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ShopDelivery extends Model {
    protected $fillable = ['shop_id','warehouse_pickup_id','delivery_date','cash_amount','online_amount','notes'];
    protected $casts = ['delivery_date'=>'date:Y-m-d','cash_amount'=>'integer','online_amount'=>'integer'];
    protected $appends = ['total_quantity','total_amount'];
    public function shop(){ return $this->belongsTo(Shop::class); }
    public function pickup(){ return $this->belongsTo(WarehousePickup::class,'warehouse_pickup_id'); }
    public function items(){ return $this->hasMany(DeliveryItem::class); }
    public function getTotalQuantityAttribute(){ return (int) $this->items->sum('quantity'); }
    public function getTotalAmountAttribute(){ return (int) $this->cash_amount + (int) $this->online_amount; }
}
