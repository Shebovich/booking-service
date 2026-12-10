package dev.pavel.booking.audit

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Propagation
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

// День 5. Аудит — ОТДЕЛЬНЫЙ бин. Если бы log() лежал в BookingService и вызывался через this,
// вызов прошёл бы мимо прокси Spring и propagation не сработал бы вообще (self-invocation).
@Service
class AuditService(
    private val repository: AuditLogRepository,
) {

    // TODO (эксперимент): сейчас REQUIRED — log() присоединяется к транзакции create().
    // 1. Создай бронь с guestName = "fail" и посмотри, осталась ли запись в audit_log.
    // 2. Поменяй на Propagation.REQUIRES_NEW, перезапусти и повтори.
    // В логе JpaTransactionManager сравни строки «Participating in existing transaction»
    // и «Suspending current transaction, creating new transaction».
    @Transactional(propagation = Propagation.REQUIRED)
    fun log(message: String) {
        repository.save(AuditLog(message = message, createdAt = Instant.now()))
    }
}
