-- День 5. Номера и внешний ключ bookings.room_id -> rooms.id.
-- Порядок важен: внешний ключ проверяет уже имеющиеся строки, поэтому сначала заполняем rooms из bookings.
-- Если добавить ключ раньше, Postgres откажет: у броней есть room_id, которых нет в пустой таблице rooms.
create table rooms (
    id   text primary key,
    name text not null
);

insert into rooms (id, name)
select distinct room_id, 'Номер ' || room_id
from bookings;

alter table bookings
    add constraint bookings_room_fk foreign key (room_id) references rooms (id);
