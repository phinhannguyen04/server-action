create sequence shoe_seq start with 1;

create table shoes (
  code      varchar2(20 char) primary key,
  name      varchar2(100 char) not null,
  color     varchar2(50 char)  not null,
  shoe_size varchar2(10 char)  not null,
  stage_a   number(10) default 0 not null,
  stage_b   number(10) default 0 not null,
  stage_c   number(10) default 0 not null,
  stage_d   number(10) default 0 not null,
  stage_e   number(10) default 0 not null,
  stage_f   number(10) default 0 not null
);


-- po
-- article
-- size


-- mso
-- fw
-- ss
-- cr2
-- cr1
-- mg
