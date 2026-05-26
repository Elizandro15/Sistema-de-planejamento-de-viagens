<?php
require_once __DIR__.'/../config/helpers.php';
setCors();
$a=$_GET['action']??'';
match($a){
    'add_stop'    =>addStop(),
    'update_stop' =>updateStop(),
    'delete_stop' =>deleteStop(),
    'add_expense' =>addExpense(),
    'del_expense' =>delExpense(),
    'export_csv'  =>exportCsv(),
    default       =>respondError('Acao invalida.',404)
};
function ownsTrip(int $tripId, array $u):array{
    $s=getDB()->prepare("SELECT * FROM trips WHERE id=?"); $s->execute([$tripId]); $t=$s->fetch();
    if(!$t) respondError('Viagem nao encontrada.',404);
    if($t['user_id']!=$u['id']&&$u['role']!='admin') respondError('Sem permissao.',403);
    return $t;
}
function addStop():void{
    $u=requireAuth(); $b=getBody(); $tid=(int)($b['trip_id']??0);
    ownsTrip($tid,$u);
    getDB()->prepare("INSERT INTO stops(trip_id,day_number,title,type,location,time_start,time_end,cost,notes)VALUES(?,?,?,?,?,?,?,?,?)")
           ->execute([$tid,$b['day_number']??1,$b['title']??'Paragem',$b['type']??'attraction',$b['location']??'',$b['time_start']??null,$b['time_end']??null,$b['cost']??0,$b['notes']??'']);
    $id=getDB()->lastInsertId();
    $s=getDB()->prepare("SELECT * FROM stops WHERE id=?"); $s->execute([$id]);
    respond($s->fetch(),201);
}
function updateStop():void{
    $u=requireAuth(); $b=getBody(); $id=(int)($b['id']??0);
    $s=getDB()->prepare("SELECT * FROM stops WHERE id=?"); $s->execute([$id]); $st=$s->fetch();
    if(!$st) respondError('Paragem nao encontrada.',404);
    ownsTrip($st['trip_id'],$u);
    getDB()->prepare("UPDATE stops SET day_number=?,title=?,type=?,location=?,time_start=?,time_end=?,cost=?,notes=?,done=? WHERE id=?")
           ->execute([$b['day_number']??$st['day_number'],$b['title']??$st['title'],$b['type']??$st['type'],$b['location']??$st['location'],$b['time_start']??$st['time_start'],$b['time_end']??$st['time_end'],$b['cost']??$st['cost'],$b['notes']??$st['notes'],(int)($b['done']??$st['done']),$id]);
    $s->execute([$id]); respond($s->fetch());
}
function deleteStop():void{
    $u=requireAuth(); $id=(int)($_GET['id']??0);
    $s=getDB()->prepare("SELECT * FROM stops WHERE id=?"); $s->execute([$id]); $st=$s->fetch();
    if(!$st) respondError('Nao encontrado.',404);
    ownsTrip($st['trip_id'],$u);
    getDB()->prepare("DELETE FROM stops WHERE id=?")->execute([$id]);
    respond(['message'=>'Paragem eliminada.']);
}
function addExpense():void{
    $u=requireAuth(); $b=getBody(); $tid=(int)($b['trip_id']??0);
    ownsTrip($tid,$u);
    $desc=trim($b['description']??''); $amt=(float)($b['amount']??0);
    if(!$desc||$amt<=0) respondError('Descricao e valor sao obrigatorios.');
    getDB()->prepare("INSERT INTO expenses(trip_id,category,description,amount,date_ref)VALUES(?,?,?,?,?)")
           ->execute([$tid,$b['category']??'other',$desc,$amt,$b['date_ref']??date('Y-m-d')]);
    $id=getDB()->lastInsertId();
    $s=getDB()->prepare("SELECT * FROM expenses WHERE id=?"); $s->execute([$id]);
    respond($s->fetch(),201);
}
function delExpense():void{
    $u=requireAuth(); $id=(int)($_GET['id']??0);
    $s=getDB()->prepare("SELECT * FROM expenses WHERE id=?"); $s->execute([$id]); $e=$s->fetch();
    if(!$e) respondError('Nao encontrado.',404);
    ownsTrip($e['trip_id'],$u);
    getDB()->prepare("DELETE FROM expenses WHERE id=?")->execute([$id]);
    respond(['message'=>'Despesa eliminada.']);
}
function exportCsv():void{
    $u=requireAuth(); $tid=(int)($_GET['trip_id']??0);
    $t=ownsTrip($tid,$u);
    $exp=getDB()->prepare("SELECT * FROM expenses WHERE trip_id=? ORDER BY date_ref"); $exp->execute([$tid]);
    $rows=$exp->fetchAll();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="despesas_'.$tid.'.csv"');
    header('Access-Control-Allow-Origin: *');
    $out=fopen('php://output','w');
    fprintf($out,chr(0xEF).chr(0xBB).chr(0xBF));
    fputcsv($out,['Data','Categoria','Descricao','Valor','Moeda'],';');
    foreach($rows as $r) fputcsv($out,[$r['date_ref'],$r['category'],$r['description'],$r['amount'],$t['currency']],';');
    fclose($out); exit;
}
