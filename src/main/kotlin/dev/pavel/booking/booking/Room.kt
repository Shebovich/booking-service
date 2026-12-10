package dev.pavel.booking.booking

import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table

// День 5. Номер — строка таблицы rooms (создаёт Flyway, V3).
// Сторона «один» связи с Booking. @OneToMany здесь нет: список броней номера пока не нужен,
// а внешний ключ всё равно лежит в bookings.
@Entity
@Table(name = "rooms")
class Room(
    @Id
    val id: String,
    var name: String,
)

// Номера нет в базе. GlobalExceptionHandler превращает это в 404.
class RoomNotFoundException(id: String) : RuntimeException("Номер $id не найден")
