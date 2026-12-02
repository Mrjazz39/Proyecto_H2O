<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoriasSeeder extends Seeder
{
    public function run(): void
    {
        $fecha = now();

        DB::table('categorias')->upsert(
            [
                [
                    'codigo' => 'fuga_agua',
                    'nombre' => 'Fuga de agua',
                    'descripcion' => 'Pérdida visible de agua en una tubería o conexión.',
                    'activa' => true,
                    'creado_en' => $fecha,
                    'actualizado_en' => $fecha,
                ],
                [
                    'codigo' => 'tuberia_danada',
                    'nombre' => 'Tubería dañada',
                    'descripcion' => 'Tubería rota, expuesta o con daño visible.',
                    'activa' => true,
                    'creado_en' => $fecha,
                    'actualizado_en' => $fecha,
                ],
                [
                    'codigo' => 'baja_presion',
                    'nombre' => 'Baja presión',
                    'descripcion' => 'Flujo de agua con presión menor a la habitual.',
                    'activa' => true,
                    'creado_en' => $fecha,
                    'actualizado_en' => $fecha,
                ],
                [
                    'codigo' => 'inundacion',
                    'nombre' => 'Inundación',
                    'descripcion' => 'Acumulación o desbordamiento de agua en un área.',
                    'activa' => true,
                    'creado_en' => $fecha,
                    'actualizado_en' => $fecha,
                ],
                [
                    'codigo' => 'otro',
                    'nombre' => 'Otro',
                    'descripcion' => 'Problema relacionado con agua que no corresponde a otra categoría.',
                    'activa' => true,
                    'creado_en' => $fecha,
                    'actualizado_en' => $fecha,
                ],
            ],
            ['codigo'],
            ['nombre', 'descripcion', 'activa', 'actualizado_en']
        );
    }
}