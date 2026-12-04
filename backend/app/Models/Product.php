<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Product extends Model {
    protected $fillable = ['name','unit','emoji','color','is_active'];
    protected $casts = ['is_active'=>'boolean'];
    public function pickupItems(){ return $this->hasMany(PickupItem::class); }
    public function deliveryItems(){ return $this->hasMany(DeliveryItem::class); }
}
