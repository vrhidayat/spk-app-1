<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class YearCriteria extends Model
{
    use HasFactory;

    protected $table = 'year_criterias';
    protected $fillable = [
        'year',
        'criteria_ids',
    ];

    protected $casts = [
        'criteria_ids' => 'array',
    ];

    public function pCriterias()
    {
        return $this->hasMany(PairwiseCriteria::class);
    }

    public function criterias()
    {
        return $this->belongsToMany(Criteria::class, 'year_pairwise_criterias');
    }

    public function projects()
    {
        return $this->hasMany(Project::class, 'year', 'year');
    }
}
