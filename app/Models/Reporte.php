<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reporte extends Model
{
    protected $table = 'reportes';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = 'actualizado_en';

    protected $fillable = [
        'categoria_id',
        'descripcion',
        'metodo_ubicacion',
        'latitud',
        'longitud',
        'direccion',
        'referencia_ubicacion',
    ];

    public function ciudadano(): BelongsTo
    {
        return $this->belongsTo(User::class, 'ciudadano_id');
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class, 'area_id');
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }

    public function prioridad(): BelongsTo
    {
        return $this->belongsTo(Prioridad::class, 'prioridad_id');
    }

    public function estado(): BelongsTo
    {
        return $this->belongsTo(EstadoReporte::class, 'estado_id');
    }

    public function archivos(): HasMany
    {
        return $this->hasMany(ArchivoReporte::class, 'reporte_id');
    }

    public function analisisIa(): HasMany
    {
        return $this->hasMany(AnalisisIa::class, 'reporte_id');
    }

    public function historialEstados(): HasMany
    {
        return $this->hasMany(
            HistorialEstadoReporte::class,
            'reporte_id'
        );
    }
}