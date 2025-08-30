<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PairwiseCriteria extends Model
{
    protected $table = 'pairwise_criterias';
    protected $fillable = [
        'year_criteria_id',
        // 'project_id',
        'criteria_a_id',
        'criteria_b_id',
        'value',
    ];
    protected $casts = [
        'value' => 'float',
    ];

    public function yearCriteria()
    {
        return $this->belongsTo(YearCriteria::class);
    }

    public function criteriaA()
    {
        return $this->belongsTo(Criteria::class, 'criteria_a_id');
    }

    public function criteriaB()
    {
        return $this->belongsTo(Criteria::class, 'criteria_b_id');
    }
}
