<?php
require_once __DIR__.'/../config/helpers.php';
setCors();
$a=$_GET['action']??'';
match($a){
    'list'   =>listTrips(),
    'get'    =>getTrip(),
    'create' =>createTrip(),
    'update' =>updateTrip(),
    'delete' =>deleteTrip(),
    'stats'  =>statsTrips(),
    default  =>respondError('Acao invalida.',404)
};
function listTrips():void{
    $u=requireAuth();
    $isAdmin=($u['role']==='admin');
    if($isAdmin){
        $s=getDB()->query("SELECT t.*,u.name as user_name FROM trips t JOIN users u ON u.id=t.user_id ORDER BY t.created_at DESC");
    } else {
        $s=getDB()->prepare("SELECT t.*,u.name as user_name FROM trips t JOIN users u ON u.id=t.user_id WHERE t.user_id=? ORDER BY t.created_at DESC");
        $s->execute([$u['id']]);
    }
    respond($s->fetchAll());
}
function getTrip():void{
    $u=requireAuth(); $id=(int)($_GET['id']??0);
    $s=getDB()->prepare("SELECT * FROM trips WHERE id=?"); $s->execute([$id]); $t=$s->fetch();
    if(!$t) respondError('Viagem nao encontrada.',404);
    if($t['user_id']!=$u['id']&&$u['role']!='admin') respondError('Sem permissao.',403);
    $stops=getDB()->prepare("SELECT * FROM stops WHERE trip_id=? ORDER BY day_number,time_start"); $stops->execute([$id]);
    $exp=getDB()->prepare("SELECT * FROM expenses WHERE trip_id=? ORDER BY date_ref"); $exp->execute([$id]);
    $t['stops']=$stops->fetchAll(); $t['expenses']=$exp->fetchAll();
    respond($t);
}
function createTrip():void{
    $u=requireAuth(); $b=getBody();
    $title=trim($b['title']??''); $dest=trim($b['destination']??''); $country=trim($b['country']??'');
    $start=$b['start_date']??''; $end=$b['end_date']??'';
    if(!$title||!$dest||!$start||!$end) respondError('Preencha os campos obrigatorios.');
    $db=getDB();
    $db->prepare("INSERT INTO trips(user_id,title,destination,country,cover_emoji,start_date,end_date,budget,currency,notes)VALUES(?,?,?,?,?,?,?,?,?,?)")
       ->execute([$u['id'],$title,$dest,$country,$b['cover_emoji']??'✈️',$start,$end,$b['budget']??0,$b['currency']??'AOA',$b['notes']??'']);
    $id=$db->lastInsertId();
    $s=$db->prepare("SELECT * FROM trips WHERE id=?"); $s->execute([$id]);
    respond($s->fetch(),201);
}
function updateTrip():void{
    $u=requireAuth(); $b=getBody(); $id=(int)($b['id']??0);
    $s=getDB()->prepare("SELECT * FROM trips WHERE id=?"); $s->execute([$id]); $t=$s->fetch();
    if(!$t) respondError('Nao encontrado.',404);
    if($t['user_id']!=$u['id']&&$u['role']!='admin') respondError('Sem permissao.',403);
    getDB()->prepare("UPDATE trips SET title=?,destination=?,country=?,cover_emoji=?,start_date=?,end_date=?,budget=?,currency=?,status=?,notes=? WHERE id=?")
           ->execute([$b['title']??$t['title'],$b['destination']??$t['destination'],$b['country']??$t['country'],$b['cover_emoji']??$t['cover_emoji'],$b['start_date']??$t['start_date'],$b['end_date']??$t['end_date'],$b['budget']??$t['budget'],$b['currency']??$t['currency'],$b['status']??$t['status'],$b['notes']??$t['notes'],$id]);
    $s->execute([$id]); respond($s->fetch());
}
function deleteTrip():void{
    $u=requireAuth(); $id=(int)($_GET['id']??0);
    $s=getDB()->prepare("SELECT user_id FROM trips WHERE id=?"); $s->execute([$id]); $t=$s->fetch();
    if(!$t) respondError('Nao encontrado.',404);
    if($t['user_id']!=$u['id']&&$u['role']!='admin') respondError('Sem permissao.',403);
    getDB()->prepare("DELETE FROM trips WHERE id=?")->execute([$id]);
    respond(['message'=>'Viagem eliminada.']);
}
function statsTrips():void{
    $u=requireAuth();
    $uid=$u['id']; $db=getDB();
    $total=$db->prepare("SELECT COUNT(*) FROM trips WHERE user_id=?"); $total->execute([$uid]);
    $countries=$db->prepare("SELECT COUNT(DISTINCT country) FROM trips WHERE user_id=?"); $countries->execute([$uid]);
    $budget=$db->prepare("SELECT COALESCE(SUM(amount),0) FROM expenses e JOIN trips t ON t.id=e.trip_id WHERE t.user_id=?"); $budget->execute([$uid]);
    $upcoming=$db->prepare("SELECT COUNT(*) FROM trips WHERE user_id=? AND start_date>=CURDATE() AND status NOT IN('cancelled','completed')"); $upcoming->execute([$uid]);
    respond(['total_trips'=>(int)$total->fetchColumn(),'countries'=>(int)$countries->fetchColumn(),'total_spent'=>(float)$budget->fetchColumn(),'upcoming'=>(int)$upcoming->fetchColumn()]);
}
