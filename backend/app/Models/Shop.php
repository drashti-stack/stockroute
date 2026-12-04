<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Shop extends Model {
    protected $fillable = ['name','area','is_active'];
    protected $casts = ['is_active'=>'boolean'];
    public function deliveries(){ return $this->hasMany(ShopDelivery::class); }
}
