<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Truck extends Model {
    protected $fillable = ['name','number_plate','capacity','is_active'];
    protected $casts = ['is_active'=>'boolean'];
    public function pickups(){ return $this->hasMany(WarehousePickup::class); }
}
