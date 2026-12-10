package dev.pavel.booking.audit

import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

// День 5. Запись журнала аудита — строка таблицы audit_log (Flyway, V4).
// IDENTITY: id выдаёт база при insert. Поэтому id nullable: до сохранения его ещё нет.
@Entity
@Table(name = "audit_log")
class AuditLog(
    val message: String,
    val createdAt: Instant,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,
)

interface AuditLogRepository : JpaRepository<AuditLog, Long>
