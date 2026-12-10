package dev.pavel.booking.booking

import org.springframework.data.jpa.repository.JpaRepository

// День 5. Репозиторий номеров, тип id — String, как в rooms.id.
interface RoomRepository : JpaRepository<Room, String>
