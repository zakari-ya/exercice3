<?php
// dashboard.php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

include_once 'config.php';

$database = new Database();
$db = $database->getConnection();

// Get total farms
$stmt = $db->prepare("SELECT COUNT(*) as total FROM EXPLOITATION");
$stmt->execute();
$totalFarms = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

// Get total active rights
$stmt = $db->prepare("SELECT COUNT(*) as total FROM HISTORIQUE_DROIT WHERE Date_Fin IS NULL OR Date_Fin >= CURDATE()");
$stmt->execute();
$totalRights = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

// Get total milk quota
$stmt = $db->prepare("
    SELECT SUM(h.Valeur) as total 
    FROM HISTORIQUE_DROIT h 
    JOIN DROIT d ON h.ID_Droit = d.ID_Droit 
    WHERE d.Type_Droit = 'Milk Quota' 
    AND (h.Date_Fin IS NULL OR h.Date_Fin >= CURDATE())
");
$stmt->execute();
$milkQuota = $stmt->fetch(PDO::FETCH_ASSOC)['total'] ?: 0;

// Get total planting rights
$stmt = $db->prepare("
    SELECT SUM(h.Valeur) as total 
    FROM HISTORIQUE_DROIT h 
    JOIN DROIT d ON h.ID_Droit = d.ID_Droit 
    WHERE d.Type_Droit = 'Planting Rights' 
    AND (h.Date_Fin IS NULL OR h.Date_Fin >= CURDATE())
");
$stmt->execute();
$plantingRights = $stmt->fetch(PDO::FETCH_ASSOC)['total'] ?: 0;

// Get rights distribution by type
$stmt = $db->prepare("
    SELECT d.Type_Droit, SUM(h.Valeur) as total 
    FROM HISTORIQUE_DROIT h 
    JOIN DROIT d ON h.ID_Droit = d.ID_Droit 
    WHERE h.Date_Fin IS NULL OR h.Date_Fin >= CURDATE()
    GROUP BY d.Type_Droit
");
$stmt->execute();
$rightsDistribution = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Get rights by commune
$stmt = $db->prepare("
    SELECT e.Commune, SUM(h.Valeur) as total 
    FROM HISTORIQUE_DROIT h 
    JOIN EXPLOITATION e ON h.ID_Exploitation = e.ID_Exploitation 
    WHERE h.Date_Fin IS NULL OR h.Date_Fin >= CURDATE()
    GROUP BY e.Commune
");
$stmt->execute();
$rightsByCommune = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'totalFarms' => $totalFarms,
    'totalRights' => $totalRights,
    'milkQuota' => $milkQuota,
    'plantingRights' => $plantingRights,
    'rightsDistribution' => $rightsDistribution,
    'rightsByCommune' => $rightsByCommune
]);
?>