<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categorias', function (Blueprint $table) {
            $table->string('codigo', 60)
                ->nullable()
                ->unique()
                ->after('id');
        });

        $categorias = [
            'Fuga de agua' => 'fuga_agua',
            'Tubería dañada' => 'tuberia_danada',
            'Baja presión' => 'baja_presion',
            'Inundación' => 'inundacion',
            'Otro' => 'otro',
        ];

        foreach ($categorias as $nombre => $codigo) {
            DB::table('categorias')
                ->where('nombre', $nombre)
                ->update(['codigo' => $codigo]);
        }

        Schema::table('categorias', function (Blueprint $table) {
            $table->string('codigo', 60)
                ->nullable(false)
                ->change();
        });
    }

    public function down(): void
    {
        Schema::table('categorias', function (Blueprint $table) {
            $table->dropUnique(['codigo']);
            $table->dropColumn('codigo');
        });
    }
};