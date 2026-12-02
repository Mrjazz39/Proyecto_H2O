<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnalisisIa extends Model
{
    protected $table = 'analisis_ia';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = null;

    protected $fillable = [
        'categoria_sugerida_id',
        'prioridad_sugerida_id',
        'confianza',
        'estado_analisis',
        'version_modelo',
        'analizado_en',
    ];

    protected function casts(): array
    {
        return [
            'confianza' => 'decimal:4',
            'analizado_en' => 'datetime',
        ];
    }

    public function reporte(): BelongsTo
    {
        return $this->belongsTo(Reporte::class, 'reporte_id');
    }

    public function categoriaSugerida(): BelongsTo
    {
        return $this->belongsTo(
            Categoria::class,
            'categoria_sugerida_id'
        );
    }

    public function prioridadSugerida(): BelongsTo
    {
        return $this->belongsTo(
            Prioridad::class,
            'prioridad_sugerida_id'
        );
    }
}