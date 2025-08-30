<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    protected $table = 'employees';
    protected $fillable = [
        'user_id',
        'nip',
        'name',
        'department_id',
        'level_id',
        'phone',
        'address',
        'entry_date',
    ];

    public static function data()
    {
        $data = Employee::all();
        return $data;
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function level()
    {
        return $this->belongsTo(Level::class, 'level_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function alternative()
    {
        return $this->hasMany(Alternative::class, 'employee_id');
    }
}
