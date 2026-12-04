<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('products', function (Blueprint $t) {
            $t->id(); $t->string('name'); $t->string('unit')->default('Peti');
            $t->string('emoji')->nullable(); $t->string('color')->default('#6366f1');
            $t->boolean('is_active')->default(true); $t->timestamps();
        });
        Schema::create('trucks', function (Blueprint $t) {
            $t->id(); $t->string('name'); $t->string('number_plate')->unique();
            $t->string('capacity')->nullable(); $t->boolean('is_active')->default(true); $t->timestamps();
        });
        Schema::create('drivers', function (Blueprint $t) {
            $t->id(); $t->string('name'); $t->string('phone')->nullable();
            $t->string('license_no')->nullable(); $t->boolean('is_active')->default(true); $t->timestamps();
        });
        Schema::create('shops', function (Blueprint $t) {
            $t->id(); $t->string('name'); $t->string('owner_name')->nullable();
            $t->string('phone')->nullable(); $t->string('address')->nullable(); $t->string('area')->nullable();
            $t->boolean('is_active')->default(true); $t->timestamps();
        });
        Schema::create('warehouse_pickups', function (Blueprint $t) {
            $t->id(); $t->foreignId('truck_id')->constrained()->cascadeOnDelete();
            $t->foreignId('driver_id')->constrained()->cascadeOnDelete();
            $t->date('pickup_date'); $t->text('notes')->nullable(); $t->timestamps();
        });
        Schema::create('pickup_items', function (Blueprint $t) {
            $t->id(); $t->foreignId('warehouse_pickup_id')->constrained()->cascadeOnDelete();
            $t->foreignId('product_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('quantity'); $t->timestamps();
            $t->unique(['warehouse_pickup_id','product_id']);
        });
        Schema::create('shop_deliveries', function (Blueprint $t) {
            $t->id(); $t->foreignId('shop_id')->constrained()->cascadeOnDelete();
            $t->foreignId('warehouse_pickup_id')->nullable()->constrained()->nullOnDelete();
            $t->date('delivery_date');
            $t->unsignedInteger('cash_amount')->default(0); $t->unsignedInteger('online_amount')->default(0);
            $t->text('notes')->nullable(); $t->timestamps();
        });
        Schema::create('delivery_items', function (Blueprint $t) {
            $t->id(); $t->foreignId('shop_delivery_id')->constrained()->cascadeOnDelete();
            $t->foreignId('product_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('quantity'); $t->timestamps();
            $t->unique(['shop_delivery_id','product_id']);
        });
    }
    public function down(): void {
        foreach (['delivery_items','shop_deliveries','pickup_items','warehouse_pickups','shops','drivers','trucks','products'] as $t) Schema::dropIfExists($t);
    }
};
