<?php
require_once __DIR__ . '/config/database.php';
$users = [
    ['Elizandro Goncalves', 'elizandro@viagem.ao', '123456',   'traveler'],
    ['Admin Viagem',        'admin@viagem.ao',     'admin123', 'admin'],
    ['Guia Local',          'guia@viagem.ao',      'guia123',  'guide'],
];
$db = getDB(); $n = 0;
foreach ($users as [$name,$email,$pass,$role]) {
    $h = password_hash($pass, PASSWORD_BCRYPT);
    $s = $db->prepare("INSERT IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)");
    $s->execute([$name,$email,$h,$role]);
    if ($s->rowCount()) $n++;
}
echo "<h2>Viagem Planner — Setup OK!</h2><p>$n utilizador(es) criado(s).</p>";
echo "<ul><li>elizandro@viagem.ao / 123456</li><li>admin@viagem.ao / admin123</li><li>guia@viagem.ao / guia123</li></ul>";
echo "<p><a href='../frontend/index.html'>Abrir site &rarr;</a></p>";
echo "<p style='color:red'><b>Apaga este ficheiro depois!</b></p>";
