<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ArchivoReporte extends Model
{
    protected $table = 'archivos_reporte';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = null;

    protected $fillable = [
        'tipo_archivo',
        'ruta_almacenamiento',
        'tipo_mime',
        'tamano_bytes',
        'duracion_segundos',
    ];

    protected function casts(): array
    {
        return [
            'tamano_bytes' => 'integer',
            'duracion_segundos' => 'integer',
        ];
    }

    public function reporte(): BelongsTo
    {
        return $this->belongsTo(Reporte::class, 'reporte_id');
    }
}