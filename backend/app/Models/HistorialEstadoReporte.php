<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HistorialEstadoReporte extends Model
{
    protected $table = 'historial_estados_reporte';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = null;

    protected $fillable = [
        'estado_anterior_id',
        'estado_nuevo_id',
        'nota',
    ];

    public function reporte(): BelongsTo
    {
        return $this->belongsTo(Reporte::class, 'reporte_id');
    }

    public function cambiadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cambiado_por_usuario_id');
    }

    public function estadoAnterior(): BelongsTo
    {
        return $this->belongsTo(
            EstadoReporte::class,
            'estado_anterior_id'
        );
    }

    public function estadoNuevo(): BelongsTo
    {
        return $this->belongsTo(
            EstadoReporte::class,
            'estado_nuevo_id'
        );
    }
}