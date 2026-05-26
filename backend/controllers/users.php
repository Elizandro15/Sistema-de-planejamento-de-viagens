<?php
require_once __DIR__.'/../config/helpers.php';
setCors();
$a=$_GET['action']??'';
match($a){
    'list'   =>listUsers(),
    'profile'=>profile(),
    default  =>respondError('Acao invalida.',404)
};
function listUsers():void{
    $u=requireAuth(); requireRole($u,['admin']);
    $s=getDB()->query("SELECT u.id,u.name,u.email,u.role,u.created_at,COUNT(t.id) as total_trips FROM users u LEFT JOIN trips t ON t.user_id=u.id GROUP BY u.id ORDER BY u.name");
    respond($s->fetchAll());
}
function profile():void{
    $u=requireAuth();
    $s=getDB()->prepare("SELECT id,name,email,role,created_at FROM users WHERE id=?");
    $s->execute([$u['id']]); respond($s->fetch());
}
