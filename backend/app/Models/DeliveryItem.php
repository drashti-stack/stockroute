<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class DeliveryItem extends Model {
    protected $fillable = ['shop_delivery_id','product_id','quantity'];
    public function delivery(){ return $this->belongsTo(ShopDelivery::class,'shop_delivery_id'); }
    public function product(){ return $this->belongsTo(Product::class); }
}
