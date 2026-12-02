<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Area extends Model
{
    protected $table = 'areas';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = 'actualizado_en';

    protected $fillable = [
        'area_padre_id',
        'nombre',
        'tipo_area',
        'activa',
    ];

    protected function casts(): array
    {
        return [
            'activa' => 'boolean',
        ];
    }

    public function areaPadre(): BelongsTo
    {
        return $this->belongsTo(self::class, 'area_padre_id');
    }

    public function areasHijas(): HasMany
    {
        return $this->hasMany(self::class, 'area_padre_id');
    }

    public function reportes(): HasMany
    {
        return $this->hasMany(Reporte::class, 'area_id');
    }
}