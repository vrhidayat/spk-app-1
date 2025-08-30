<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $table = 'projects';
    protected $fillable = [
        'code',
        'user_id',
        'title',
        'year'
    ];

    function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function pCriterias()
    {
        return $this->hasMany(PairwiseCriteria::class, 'project_id', 'id');
    }

    public function pAlternatives()
    {
        return $this->hasMany(PairwiseAlternative::class, 'project_id', 'id');
    }

    public function yearCriteria()
    {
        return $this->hasOne(YearCriteria::class, 'year', 'year');
    }
}
