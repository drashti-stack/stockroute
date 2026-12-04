<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('shops', function (Blueprint $t) {
            $t->dropColumn(['owner_name','phone','address']);
        });
    }
    public function down(): void {
        Schema::table('shops', function (Blueprint $t) {
            $t->string('owner_name')->nullable();
            $t->string('phone')->nullable();
            $t->string('address')->nullable();
        });
    }
};
