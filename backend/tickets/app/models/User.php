<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    protected $table = 'users';

    protected $fillable = ['nombre', 'email', 'password', 'role'];

    // Nunca enviar la contraseña en las respuestas JSON
    protected $hidden = ['password'];

    public $timestamps = false;
}
