<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Driver extends Model {
    protected $fillable = ['name','phone','license_no','is_active'];
    protected $casts = ['is_active'=>'boolean'];
    public function pickups(){ return $this->hasMany(WarehousePickup::class); }
}
