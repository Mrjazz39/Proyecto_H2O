<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RegistroAuditoria extends Model
{
    protected $table = 'registros_auditoria';

    public const CREATED_AT = 'creado_en';
    public const UPDATED_AT = null;

    protected $fillable = [
        'accion',
        'tipo_entidad',
        'entidad_id',
        'campos_modificados',
        'valores_anteriores',
        'valores_nuevos',
        'resultado',
    ];

    protected function casts(): array
    {
        return [
            'entidad_id' => 'integer',
            'campos_modificados' => 'array',
            'valores_anteriores' => 'array',
            'valores_nuevos' => 'array',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'usuario_id');
    }
}