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
        Schema::create('pairwise_criterias', function (Blueprint $table) {
            $table->id();
            // $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->foreignId('criteria_a_id')->constrained('criterias')->onDelete('cascade');
            $table->foreignId('criteria_b_id')->constrained('criterias')->onDelete('cascade');
            $table->decimal('value', 8, 4);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pairwise_criterias');
    }
};
