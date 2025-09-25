<?php include("db.php"); ?>
<!DOCTYPE html>
<html>
<head>
    <title>Add Customer</title>
</head>
<body>
    <h2>Add New Customer</h2>
    <form method="POST">
        Name: <input type="text" name="CustomerName" required><br><br>
        Vehicle Reg: <input type="text" name="VehicleRegNumber" required><br><br>
        Email: <input type="email" name="Email"><br><br>
        Phone: <input type="text" name="PhoneNumber"><br><br>
        <button type="submit">Save</button>
    </form>

<?php
if ($_SERVER['REQUEST_METHOD'] == "POST") {
    $name = $_POST['CustomerName'];
    $reg = $_POST['VehicleRegNumber'];
    $email = $_POST['Email'];
    $phone = $_POST['PhoneNumber'];

    $sql = "INSERT INTO Customers (CustomerName, VehicleRegNumber, Email, PhoneNumber) 
            VALUES ('$name','$reg','$email','$phone')";
    if ($conn->query($sql) === TRUE) {
        echo "<p>Customer added successfully!</p>";
    } else {
        echo "Error: " . $conn->error;
    }
}
?>
</body>
</html>
