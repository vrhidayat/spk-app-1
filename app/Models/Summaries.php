<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Summaries extends Model
{
    protected $table = 'summaries';
    protected $fillable = [
        'alternative_id',
        'project_id',
        'score',
        'rank',
        'grade',
        'decision',
        'year',
        'calculated_at'
    ];

    protected $casts = [
        'score' => 'float',
        'rank' => 'integer',
        'calculated_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function alternative()
    {
        return $this->belongsTo(Alternative::class, 'alternative_id');
    }

    public function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
