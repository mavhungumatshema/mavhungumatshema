CREATE DATABASE ParkingSystem;
USE ParkingSystem;

-- Customers Table
CREATE TABLE Customers (
    CustomerID INT PRIMARY KEY AUTO_INCREMENT,
    CustomerName VARCHAR(100) NOT NULL,
    VehicleRegNumber VARCHAR(20) NOT NULL,
    Email VARCHAR(150),
    PhoneNumber VARCHAR(20),
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parking Tickets Table
CREATE TABLE ParkingTickets (
    TicketID INT PRIMARY KEY AUTO_INCREMENT,
    CustomerID INT NOT NULL,
    ParkingBay VARCHAR(50) NOT NULL,
    IssueDateTime DATETIME NOT NULL,
    ExpiryDateTime DATETIME NOT NULL,
    AmountCharged DECIMAL(10,2) NOT NULL,
    PaymentStatus ENUM('Paid', 'Unpaid', 'Partially Paid') DEFAULT 'Unpaid',
    Notes TEXT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)
);

-- Payments Table
CREATE TABLE Payments (
    PaymentID INT PRIMARY KEY AUTO_INCREMENT,
    TicketID INT NOT NULL,
    PaymentAmount DECIMAL(10,2) NOT NULL,
    PaymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    PaymentMethod ENUM('Cash', 'Credit Card', 'Debit Card', 'Online Transfer', 'Mobile Payment') NOT NULL,
    TransactionReference VARCHAR(100),
    FOREIGN KEY (TicketID) REFERENCES ParkingTickets(TicketID)
);
