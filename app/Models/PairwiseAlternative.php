<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PairwiseAlternative extends Model
{
    protected $table = 'pairwise_alternatives';
    protected $fillable = [
        'project_id',
        'criteria_id',
        'alternative_a_id',
        'alternative_b_id',
        'value',
    ];
    protected $casts = [
        'value' => 'float',
    ];


    public function criteria()
    {
        return $this->belongsTo(Criteria::class, 'criteria_id');
    }

    public function alternativeA()
    {
        return $this->belongsTo(Alternative::class, 'alternative_a_id');
    }

    public function alternativeB()
    {
        return $this->belongsTo(Alternative::class, 'alternative_b_id');
    }
}
