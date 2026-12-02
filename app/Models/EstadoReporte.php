<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EstadoReporte extends Model
{
    protected $table = 'estados_reporte';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = 'actualizado_en';

    protected $fillable = [
        'nombre',
        'descripcion',
    ];

    public function reportes(): HasMany
    {
        return $this->hasMany(Reporte::class, 'estado_id');
    }

    public function historialComoAnterior(): HasMany
    {
        return $this->hasMany(
            HistorialEstadoReporte::class,
            'estado_anterior_id'
        );
    }

    public function historialComoNuevo(): HasMany
    {
        return $this->hasMany(
            HistorialEstadoReporte::class,
            'estado_nuevo_id'
        );
    }
}