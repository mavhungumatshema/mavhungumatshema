<?php include("db.php"); ?>
<!DOCTYPE html>
<html>
<head>
    <title>View Tickets</title>
</head>
<body>
    <h2>All Parking Tickets</h2>
    <table border="1" cellpadding="8">
        <tr>
            <th>Ticket ID</th>
            <th>Customer ID</th>
            <th>Parking Bay</th>
            <th>Issue Date</th>
            <th>Expiry Date</th>
            <th>Amount</th>
            <th>Status</th>
        </tr>

<?php
$result = $conn->query("SELECT * FROM ParkingTickets");
while ($row = $result->fetch_assoc()) {
    echo "<tr>
            <td>{$row['TicketID']}</td>
            <td>{$row['CustomerID']}</td>
            <td>{$row['ParkingBay']}</td>
            <td>{$row['IssueDateTime']}</td>
            <td>{$row['ExpiryDateTime']}</td>
            <td>{$row['AmountCharged']}</td>
            <td>{$row['PaymentStatus']}</td>
          </tr>";
}
?>
    </table>
</body>
</html>
