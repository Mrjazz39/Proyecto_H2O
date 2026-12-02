<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prioridad extends Model
{
    protected $table = 'prioridades';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = 'actualizado_en';

    protected $fillable = [
        'nombre',
        'descripcion',
    ];

    public function reportes(): HasMany
    {
        return $this->hasMany(Reporte::class, 'prioridad_id');
    }

    public function analisisIa(): HasMany
    {
        return $this->hasMany(AnalisisIa::class, 'prioridad_sugerida_id');
    }
}