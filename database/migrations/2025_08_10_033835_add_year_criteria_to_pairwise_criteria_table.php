<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pairwise_criterias', function (Blueprint $table) {
            $table->foreignId('year_criteria_id')->constrained('year_criterias')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pairwise_criteria', function (Blueprint $table) {
            $table->dropColumn('year_criteria_id');
        });
    }
};
