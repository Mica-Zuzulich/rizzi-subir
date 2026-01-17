<?php
// =================================================================
// 1. CARGAR LIBRERÍAS Y VARIABLES DE ENTORNO
// =================================================================

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Asumiendo que env_loader.php está en el mismo directorio (/public_html/)
require 'env_loader.php'; 
if (!loadEnv()) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error de configuración interna (ENV)."]);
    exit;
}

// Asumiendo que PHPMailer está en /public_html/PHPMailer/
require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

// =================================================================
// 2. CONFIGURACIÓN Y CHEQUEO DE VARIABLES
// =================================================================

$recaptcha_secret_key = getenv('RECAPTCHA_SECRET_KEY');
$smtp_user            = getenv('MAIL_USER');
$smtp_pass            = getenv('MAIL_PASS');

// Permite solo a tu dominio acceder al script
$allowed_origin = "https://rizziinversiones.com";     
$mail_to        = 'investments.rizzi@gmail.com';     

if (!$recaptcha_secret_key || !$smtp_user || !$smtp_pass) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error de configuración (Credenciales secretas no cargadas)."]);
    exit;
}
// =================================================================
// 3. LECTURA DE JSON O FORM-DATA Y EXTRACCIÓN DE DATOS
// =================================================================
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Origin: " . $allowed_origin); 

if ($_SERVER['HTTP_ORIGIN'] !== $allowed_origin) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Origen no autorizado."]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") { http_response_code(200); exit; }
if ($_SERVER["REQUEST_METHOD"] !== "POST") { 
    http_response_code(405); 
    echo json_encode(["success" => false, "message" => "Método no permitido."]); 
    exit; 
}

// ✅ Intentamos primero leer el cuerpo JSON
$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput);

// ✅ Si no hay JSON, intentamos con $_POST (por si viene como FormData)
if (!$data) {
    $data = (object) $_POST;
}

// Chequeo extra: si aún así viene vacío, error
if (empty((array)$data)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Error: No se recibieron datos del formulario."]);
    exit;
}

// Extracción de datos
$nombre       = trim($data->nombre ?? '');
$email        = filter_var(trim($data->correo ?? ''), FILTER_SANITIZE_EMAIL);
$telefono     = trim($data->telefono ?? '');
$pais         = trim($data->pais ?? '');
$mensaje      = trim($data->comentarios ?? '');

$captchaToken = $data->{'g-recaptcha-response'} ?? ''; 

// Validación estricta de Campos Requeridos
if (empty($nombre) || empty($email) || empty($telefono) || empty($pais) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Campos requeridos (nombre, correo, teléfono, país) incompletos o correo inválido."]);
    exit;
}
// Saneamiento
$nombre = htmlspecialchars($nombre, ENT_QUOTES, 'UTF-8');
$mensaje = htmlspecialchars($mensaje, ENT_QUOTES, 'UTF-8');


// =================================================================
// 4. VERIFICACIÓN DEL ReCAPTCHA (El punto de fallo anterior)
// =================================================================

if (empty($captchaToken)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Falta la verificación de ReCAPTCHA."]);
    exit;
}

$recaptcha_url = 'https://www.google.com/recaptcha/api/siteverify';
$recaptcha_response = @file_get_contents($recaptcha_url . '?secret=' . $recaptcha_secret_key . '&response=' . $captchaToken);

if ($recaptcha_response === FALSE) { http_response_code(503); echo json_encode(["success" => false, "message" => "Error al contactar el servicio de ReCAPTCHA."]); exit; }

$recaptcha_data = json_decode($recaptcha_response);

// ¡UMBRAL DE RECAPTCHA v2! Debe ser success: true.
if (!$recaptcha_data->success) { 
    // ESTA ES LA LÍNEA QUE DIO EL ERROR "Verificación de ReCAPTCHA fallida"
    http_response_code(403); 
    echo json_encode(["success" => false, "message" => "Verificación de ReCAPTCHA fallida. Intenta nuevamente."]);
    exit;
}


// =================================================================
// 5. CONFIGURACIÓN Y ENVÍO DEL CORREO
// =================================================================

$mail = new PHPMailer(true);
try {
    // Configuración SMTP
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com'; 
    $mail->SMTPAuth   = true;
    $mail->Username   = $smtp_user; 
    $mail->Password   = $smtp_pass;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; 
    $mail->Port       = 587;

    $mail->setFrom($smtp_user, 'Formulario Web Rizzi-Group'); 
    $mail->addAddress($mail_to); 
    $mail->addReplyTo($email, $nombre);
    
    // Contenido del Email
    $mail->isHTML(false);
    $mail->Subject = 'Nueva Consulta WEB: ' . $nombre;
    $mail->Body    = "Nombre: " . $nombre . "\nCorreo: " . $email . "\nTeléfono: " . $telefono . "\nPaís: " . $pais . "\n\nMensaje:\n" . $mensaje;

    $mail->send();
    
    http_response_code(200);
    echo json_encode(["success" => true, "message" => "¡Mensaje enviado con éxito!"]);

} catch (Exception $e) {
    http_response_code(500);
    error_log("PHPMailer Error: " . $e->getMessage()); 
    echo json_encode(["success" => false, "message" => "Error del servidor: No se pudo enviar el correo."]);
}
?>