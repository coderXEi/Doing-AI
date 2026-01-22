--
-- PostgreSQL database dump
--

-- Dumped from database version 9.6.10
-- Dumped by pg_dump version 9.6.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: plpgsql; Type: EXTENSION; Schema: -; Owner:
--

CREATE EXTENSION IF NOT EXISTS plpgsql WITH SCHEMA pg_catalog;


--
-- Name: EXTENSION plpgsql; Type: COMMENT; Schema: -; Owner:
--

-- COMMENT ON EXTENSION plpgsql IS 'PL/pgSQL procedural language';


SET default_tablespace = '';

SET default_with_oids = false;

--
-- Name: _gen_table; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.gen_table (
    table_id character varying(1) DEFAULT NULL::character varying,
    table_name character varying(1) DEFAULT NULL::character varying,
    table_comment character varying(1) DEFAULT NULL::character varying,
    sub_table_name character varying(1) DEFAULT NULL::character varying,
    sub_table_fk_name character varying(1) DEFAULT NULL::character varying,
    class_name character varying(1) DEFAULT NULL::character varying,
    tpl_category character varying(1) DEFAULT NULL::character varying,
    tpl_web_type character varying(1) DEFAULT NULL::character varying,
    package_name character varying(1) DEFAULT NULL::character varying,
    module_name character varying(1) DEFAULT NULL::character varying,
    business_name character varying(1) DEFAULT NULL::character varying,
    function_name character varying(1) DEFAULT NULL::character varying,
    function_author character varying(1) DEFAULT NULL::character varying,
    gen_type character varying(1) DEFAULT NULL::character varying,
    gen_path character varying(1) DEFAULT NULL::character varying,
    options character varying(1) DEFAULT NULL::character varying,
    status character varying(1) DEFAULT NULL::character varying,
    del_flag character varying(1) DEFAULT NULL::character varying,
    create_by character varying(1) DEFAULT NULL::character varying,
    create_time character varying(1) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.gen_table OWNER TO rebasedata;

--
-- Name: _gen_table_column; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.gen_table_column (
    column_id character varying(1) DEFAULT NULL::character varying,
    table_id character varying(1) DEFAULT NULL::character varying,
    column_name character varying(1) DEFAULT NULL::character varying,
    column_comment character varying(1) DEFAULT NULL::character varying,
    column_type character varying(1) DEFAULT NULL::character varying,
    java_type character varying(1) DEFAULT NULL::character varying,
    java_field character varying(1) DEFAULT NULL::character varying,
    is_pk character varying(1) DEFAULT NULL::character varying,
    is_increment character varying(1) DEFAULT NULL::character varying,
    is_required character varying(1) DEFAULT NULL::character varying,
    is_insert character varying(1) DEFAULT NULL::character varying,
    is_edit character varying(1) DEFAULT NULL::character varying,
    is_list character varying(1) DEFAULT NULL::character varying,
    is_query character varying(1) DEFAULT NULL::character varying,
    query_type character varying(1) DEFAULT NULL::character varying,
    html_type character varying(1) DEFAULT NULL::character varying,
    dict_type character varying(1) DEFAULT NULL::character varying,
    column_default character varying(1) DEFAULT NULL::character varying,
    sort character varying(1) DEFAULT NULL::character varying,
    status character varying(1) DEFAULT NULL::character varying,
    del_flag character varying(1) DEFAULT NULL::character varying,
    create_by character varying(1) DEFAULT NULL::character varying,
    create_time character varying(1) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.gen_table_column OWNER TO rebasedata;

--
-- Name: _sys_config; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_config (
    config_id smallint,
    config_name character varying(15) DEFAULT NULL::character varying,
    config_key character varying(26) DEFAULT NULL::character varying,
    config_value character varying(10) DEFAULT NULL::character varying,
    config_type character varying(1) DEFAULT NULL::character varying,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(68) DEFAULT NULL::character varying,
    status smallint,
    del_flag smallint
);


-- ALTER TABLE public.sys_config OWNER TO rebasedata;

--
-- Name: _sys_dept; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_dept (
    dept_id smallint,
    parent_id smallint,
    ancestors character varying(9) DEFAULT NULL::character varying,
    dept_name character varying(12) DEFAULT NULL::character varying,
    order_num smallint,
    leader character varying(10) DEFAULT NULL::character varying,
    phone bigint,
    email character varying(9) DEFAULT NULL::character varying,
    status smallint,
    del_flag smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_dept OWNER TO rebasedata;

--
-- Name: _sys_dict_data; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_dict_data (
    dict_code smallint,
    dict_sort smallint,
    dict_label character varying(4) DEFAULT NULL::character varying,
    dict_value character varying(7) DEFAULT NULL::character varying,
    dict_type character varying(18) DEFAULT NULL::character varying,
    css_class character varying(1) DEFAULT NULL::character varying,
    list_class character varying(7) DEFAULT NULL::character varying,
    is_default character varying(1) DEFAULT NULL::character varying,
    status smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(5) DEFAULT NULL::character varying,
    del_flag smallint
);


-- ALTER TABLE public.sys_dict_data OWNER TO rebasedata;

--
-- Name: _sys_dict_type; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_dict_type (
    dict_id smallint,
    dict_name character varying(4) DEFAULT NULL::character varying,
    dict_type character varying(18) DEFAULT NULL::character varying,
    status smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(6) DEFAULT NULL::character varying,
    del_flag smallint
);


-- ALTER TABLE public.sys_dict_type OWNER TO rebasedata;

--
-- Name: _sys_job; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_job (
    job_id smallint,
    job_name character varying(8) DEFAULT NULL::character varying,
    job_group character varying(7) DEFAULT NULL::character varying,
    invoke_target character varying(52) DEFAULT NULL::character varying,
    cron_expression character varying(14) DEFAULT NULL::character varying,
    misfire_policy smallint,
    concurrent smallint,
    status smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_job OWNER TO rebasedata;

--
-- Name: _sys_job_log; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_job_log (
    job_log_id character varying(1) DEFAULT NULL::character varying,
    job_name character varying(1) DEFAULT NULL::character varying,
    job_group character varying(1) DEFAULT NULL::character varying,
    invoke_target character varying(1) DEFAULT NULL::character varying,
    job_message character varying(1) DEFAULT NULL::character varying,
    status character varying(1) DEFAULT NULL::character varying,
    exception_info character varying(1) DEFAULT NULL::character varying,
    create_time character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_job_log OWNER TO rebasedata;

--
-- Name: _sys_logininfor; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_logininfor (
    info_id character varying(1) DEFAULT NULL::character varying,
    user_name character varying(1) DEFAULT NULL::character varying,
    ipaddr character varying(1) DEFAULT NULL::character varying,
    login_location character varying(1) DEFAULT NULL::character varying,
    browser character varying(1) DEFAULT NULL::character varying,
    os character varying(1) DEFAULT NULL::character varying,
    status character varying(1) DEFAULT NULL::character varying,
    msg character varying(1) DEFAULT NULL::character varying,
    del_flag character varying(1) DEFAULT NULL::character varying,
    login_time character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_logininfor OWNER TO rebasedata;

--
-- Name: _sys_menu; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_menu (
    menu_id smallint,
    menu_name character varying(4) DEFAULT NULL::character varying,
    parent_id smallint,
    order_num smallint,
    path character varying(10) DEFAULT NULL::character varying,
    component character varying(24) DEFAULT NULL::character varying,
    query character varying(1) DEFAULT NULL::character varying,
    is_frame smallint,
    is_cache smallint,
    menu_type character varying(1) DEFAULT NULL::character varying,
    visible smallint,
    status smallint,
    perms character varying(26) DEFAULT NULL::character varying,
    icon character varying(10) DEFAULT NULL::character varying,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(6) DEFAULT NULL::character varying,
    del_flag smallint
);


-- ALTER TABLE public.sys_menu OWNER TO rebasedata;

--
-- Name: _sys_notice; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_notice (
    notice_id smallint,
    notice_title character varying(32) DEFAULT NULL::character varying,
    notice_type smallint,
    notice_content character varying(5) DEFAULT NULL::character varying,
    status smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    del_flag smallint,
    remark character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_notice OWNER TO rebasedata;

--
-- Name: _sys_oper_log; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_oper_log (
    title character varying(1) DEFAULT NULL::character varying,
    business_type character varying(1) DEFAULT NULL::character varying,
    request_method character varying(1) DEFAULT NULL::character varying,
    operator_type character varying(1) DEFAULT NULL::character varying,
    oper_name character varying(1) DEFAULT NULL::character varying,
    dept_name character varying(1) DEFAULT NULL::character varying,
    oper_url character varying(1) DEFAULT NULL::character varying,
    oper_location character varying(1) DEFAULT NULL::character varying,
    oper_param character varying(1) DEFAULT NULL::character varying,
    json_result character varying(1) DEFAULT NULL::character varying,
    error_msg character varying(1) DEFAULT NULL::character varying,
    oper_id character varying(1) DEFAULT NULL::character varying,
    method character varying(1) DEFAULT NULL::character varying,
    oper_ip character varying(1) DEFAULT NULL::character varying,
    oper_time character varying(1) DEFAULT NULL::character varying,
    status character varying(1) DEFAULT NULL::character varying,
    cost_time character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_oper_log OWNER TO rebasedata;

--
-- Name: _sys_post; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_post (
    post_id smallint,
    post_code character varying(4) DEFAULT NULL::character varying,
    post_name character varying(4) DEFAULT NULL::character varying,
    post_sort smallint,
    status smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying,
    del_flag smallint
);


-- ALTER TABLE public.sys_post OWNER TO rebasedata;

--
-- Name: _sys_role; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_role (
    role_id smallint,
    role_name character varying(5) DEFAULT NULL::character varying,
    role_key character varying(6) DEFAULT NULL::character varying,
    role_sort smallint,
    data_scope smallint,
    menu_check_strictly smallint,
    dept_check_strictly smallint,
    status smallint,
    del_flag smallint,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(5) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_role OWNER TO rebasedata;

--
-- Name: _sys_role_dept; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_role_dept (
    role_id smallint,
    dept_id smallint
);


-- ALTER TABLE public.sys_role_dept OWNER TO rebasedata;

--
-- Name: _sys_role_menu; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_role_menu (
    role_id smallint,
    menu_id smallint
);


-- ALTER TABLE public.sys_role_menu OWNER TO rebasedata;

--
-- Name: _sys_upload; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_upload (
    status character varying(1) DEFAULT NULL::character varying,
    del_flag character varying(1) DEFAULT NULL::character varying,
    create_by character varying(1) DEFAULT NULL::character varying,
    create_time character varying(1) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(1) DEFAULT NULL::character varying,
    upload_id character varying(1) DEFAULT NULL::character varying,
    size character varying(1) DEFAULT NULL::character varying,
    file_name character varying(1) DEFAULT NULL::character varying,
    new_file_name character varying(1) DEFAULT NULL::character varying,
    url character varying(1) DEFAULT NULL::character varying,
    ext character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_upload OWNER TO rebasedata;

--
-- Name: _sys_user; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_user (
    user_id smallint,
    dept_id smallint,
    user_name character varying(5) DEFAULT NULL::character varying,
    nick_name character varying(10) DEFAULT NULL::character varying,
    user_type smallint,
    email character varying(10) DEFAULT NULL::character varying,
    phonenumber bigint,
    sex smallint,
    password character varying(60) DEFAULT NULL::character varying,
    status smallint,
    del_flag smallint,
    login_ip character varying(9) DEFAULT NULL::character varying,
    create_by character varying(5) DEFAULT NULL::character varying,
    create_time character varying(19) DEFAULT NULL::character varying,
    update_by character varying(1) DEFAULT NULL::character varying,
    update_time character varying(1) DEFAULT NULL::character varying,
    remark character varying(3) DEFAULT NULL::character varying,
    avatar character varying(1) DEFAULT NULL::character varying,
    login_date character varying(1) DEFAULT NULL::character varying
);


-- ALTER TABLE public.sys_user OWNER TO rebasedata;

--
-- Name: _sys_user_post; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_user_post (
    user_id smallint,
    post_id smallint
);


-- ALTER TABLE public.sys_user_post OWNER TO rebasedata;

--
-- Name: _sys_user_role; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.sys_user_role (
    user_id smallint,
    role_id smallint
);


-- ALTER TABLE public.sys_user_role OWNER TO rebasedata;

--
-- Data for Name: _gen_table; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.gen_table



--
-- Data for Name: _gen_table_column; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.gen_table_column



--
-- Data for Name: _sys_config; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

--
-- Data for Name: _sys_config; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_config
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('1', '主框架页-默认皮肤样式名称', 'sys.index.skinName', 'skin-blue', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '蓝色 skin-blue、绿色 skin-green、紫色 skin-purple、红色 skin-red、黄色 skin-yellow', '0', '0');
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('2', '用户管理-账号初始密码', 'sys.user.initPassword', '123456', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '初始化密码 123456', '0', '0');
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('3', '主框架页-侧边栏主题', 'sys.index.sideTheme', 'theme-dark', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '深色主题theme-dark，浅色主题theme-light', '0', '0');
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('4', '账号自助-验证码开关', 'sys.account.captchaEnabled', 'true', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '是否开启验证码功能（true开启，false关闭）', '0', '0');
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('5', '账号自助-是否开启用户注册功能', 'sys.account.registerUser', 'false', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '是否开启注册用户功能（true开启，false关闭）', '0', '0');
INSERT INTO public.sys_config (config_id, config_name, config_key, config_value, config_type, create_by, create_time, update_by, update_time, remark, status, del_flag) VALUES ('6', '用户登录-黑名单列表', 'sys.login.blackIPList', '', 'Y', 'admin', '2025-02-28 16:52:10', '', NUll, '设置登录IP黑名单限制，多个匹配项以;分隔，支持匹配（*通配、网段）', '0', '0');



--
-- Data for Name: _sys_dept; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_dept
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('100', '0', '0', 'Doing', '0', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('101', '100', '0,100', '深圳总公司', '1', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('102', '100', '0,100', '长沙分公司', '2', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('103', '101', '0,100,101', '研发部门', '1', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('104', '101', '0,100,101', '市场部门', '2', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('105', '101', '0,100,101', '测试部门', '3', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('106', '101', '0,100,101', '财务部门', '4', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('107', '101', '0,100,101', '运维部门', '5', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('108', '102', '0,100,102', '市场部门', '1', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_dept (dept_id, parent_id, ancestors, dept_name, order_num, leader, phone, email, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('109', '102', '0,100,102', '财务部门', '2', 'Doing-Hub', '15888888888', 'admin@doing.com', '0', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '');



--
-- Data for Name: _sys_dict_data; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_dict_data
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1', '1', '男', '0', 'sys_user_sex', '', '', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '性别男', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('2', '2', '女', '1', 'sys_user_sex', '', '', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '性别女', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('3', '3', '未知', '2', 'sys_user_sex', '', '', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '性别未知', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('4', '1', '显示', '0', 'sys_show_hide', '', 'primary', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '显示菜单', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('5', '2', '隐藏', '1', 'sys_show_hide', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '隐藏菜单', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('6', '1', '正常', '0', 'sys_normal_disable', '', 'primary', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '正常状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('7', '2', '停用', '1', 'sys_normal_disable', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '停用状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('8', '1', '正常', '0', 'sys_job_status', '', 'primary', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '正常状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('9', '2', '暂停', '1', 'sys_job_status', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '停用状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('10', '1', '默认', 'DEFAULT', 'sys_job_group', '', '', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '默认分组', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('11', '2', '系统', 'SYSTEM', 'sys_job_group', '', '', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '系统分组', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('12', '1', '是', 'Y', 'sys_yes_no', '', 'primary', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '系统默认是', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('13', '2', '否', 'N', 'sys_yes_no', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '系统默认否', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('14', '1', '通知', '1', 'sys_notice_type', '', 'warning', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '通知', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('15', '2', '公告', '2', 'sys_notice_type', '', 'success', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '公告', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('16', '1', '正常', '0', 'sys_notice_status', '', 'primary', 'Y', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '正常状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('17', '2', '关闭', '1', 'sys_notice_status', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '关闭状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('18', '99', '其他', '0', 'sys_oper_type', '', 'info', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '其他操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('19', '1', '新增', '1', 'sys_oper_type', '', 'info', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '新增操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('20', '2', '修改', '2', 'sys_oper_type', '', 'info', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '修改操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('21', '3', '删除', '3', 'sys_oper_type', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '删除操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('22', '4', '授权', '4', 'sys_oper_type', '', 'primary', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '授权操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('23', '5', '导出', '5', 'sys_oper_type', '', 'warning', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '导出操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('24', '6', '导入', '6', 'sys_oper_type', '', 'warning', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '导入操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('25', '7', '强退', '7', 'sys_oper_type', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '强退操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('26', '8', '生成代码', '8', 'sys_oper_type', '', 'warning', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '生成操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('27', '9', '清空数据', '9', 'sys_oper_type', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '清空操作', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('28', '1', '成功', '0', 'sys_common_status', '', 'primary', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '正常状态', '0');
INSERT INTO public.sys_dict_data (dict_code, dict_sort, dict_label, dict_value, dict_type, css_class, list_class, is_default, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('29', '2', '失败', '1', 'sys_common_status', '', 'danger', 'N', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '停用状态', '0');



--
-- Data for Name: _sys_dict_type; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_dict_type
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1', '用户性别', 'sys_user_sex', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '用户性别列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('2', '菜单状态', 'sys_show_hide', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '菜单状态列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('3', '系统开关', 'sys_normal_disable', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '系统开关列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('4', '任务状态', 'sys_job_status', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '任务状态列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('5', '任务分组', 'sys_job_group', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '任务分组列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('6', '系统是否', 'sys_yes_no', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '系统是否列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('7', '通知类型', 'sys_notice_type', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '通知类型列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('8', '通知状态', 'sys_notice_status', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '通知状态列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('9', '操作类型', 'sys_oper_type', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '操作类型列表', '0');
INSERT INTO public.sys_dict_type (dict_id, dict_name, dict_type, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('10', '系统状态', 'sys_common_status', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '登录状态列表', '0');



--
-- Data for Name: _sys_job; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_job
INSERT INTO public.sys_job (job_id, job_name, job_group, invoke_target, cron_expression, misfire_policy, concurrent, status, create_by, create_time, update_by, update_time, remark) VALUES ('1', '系统默认（无参）', 'DEFAULT', 'task.noParams', '0/10 * * * * ?', '3', '1', '1', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_job (job_id, job_name, job_group, invoke_target, cron_expression, misfire_policy, concurrent, status, create_by, create_time, update_by, update_time, remark) VALUES ('2', '系统默认（有参）', 'DEFAULT', 'task.params(''ry'')', '0/15 * * * * ?', '3', '1', '1', 'admin', '2025-02-28 16:52:10', '', NUll, '');
INSERT INTO public.sys_job (job_id, job_name, job_group, invoke_target, cron_expression, misfire_policy, concurrent, status, create_by, create_time, update_by, update_time, remark) VALUES ('3', '系统默认（多参）', 'DEFAULT', 'task.multipleParams(''ry'', true, 2000L, 316.50D, 100)', '0/20 * * * * ?', '3', '1', '1', 'admin', '2025-02-28 16:52:10', '', NUll, '');



--
-- Data for Name: _sys_job_log; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_job_log



--
-- Data for Name: _sys_logininfor; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_logininfor



--
-- Data for Name: _sys_menu; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_menu
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1', '系统管理', '0', '1', 'system', '', '', '1', '0', 'M', '0', '0', '', 'system', 'admin', '2025-02-28 16:52:10', '', NUll, '系统管理目录', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('2', '系统监控', '0', '2', 'monitor', '', '', '1', '0', 'M', '0', '0', '', 'monitor', 'admin', '2025-02-28 16:52:10', '', NUll, '系统监控目录', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('3', '系统工具', '0', '3', 'tool', '', '', '1', '0', 'M', '0', '0', '', 'tool', 'admin', '2025-02-28 16:52:10', '', NUll, '系统工具目录', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('100', '用户管理', '1', '1', 'user', 'system/user/index', '', '1', '0', 'C', '0', '0', 'system:user:list', 'user', 'admin', '2025-02-28 16:52:10', '', NUll, '用户管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('101', '角色管理', '1', '2', 'role', 'system/role/index', '', '1', '0', 'C', '0', '0', 'system:role:list', 'peoples', 'admin', '2025-02-28 16:52:10', '', NUll, '角色管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('102', '菜单管理', '1', '3', 'menu', 'system/menu/index', '', '1', '0', 'C', '0', '0', 'system:menu:list', 'tree-table', 'admin', '2025-02-28 16:52:10', '', NUll, '菜单管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('103', '部门管理', '1', '4', 'dept', 'system/dept/index', '', '1', '0', 'C', '0', '0', 'system:dept:list', 'tree', 'admin', '2025-02-28 16:52:10', '', NUll, '部门管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('104', '岗位管理', '1', '5', 'post', 'system/post/index', '', '1', '0', 'C', '0', '0', 'system:post:list', 'post', 'admin', '2025-02-28 16:52:10', '', NUll, '岗位管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('105', '字典管理', '1', '6', 'dict', 'system/dict/index', '', '1', '0', 'C', '0', '0', 'system:dict:list', 'dict', 'admin', '2025-02-28 16:52:10', '', NUll, '字典管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('106', '参数设置', '1', '7', 'config', 'system/config/index', '', '1', '0', 'C', '0', '0', 'system:config:list', 'edit', 'admin', '2025-02-28 16:52:10', '', NUll, '参数设置菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('107', '通知公告', '1', '8', 'notice', 'system/notice/index', '', '1', '0', 'C', '0', '0', 'system:notice:list', 'message', 'admin', '2025-02-28 16:52:10', '', NUll, '通知公告菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('108', '日志管理', '1', '9', 'log', '', '', '1', '0', 'M', '0', '0', '', 'log', 'admin', '2025-02-28 16:52:10', '', NUll, '日志管理菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('109', '在线用户', '2', '1', 'online', 'monitor/online/index', '', '1', '0', 'C', '0', '0', 'monitor:online:list', 'online', 'admin', '2025-02-28 16:52:10', '', NUll, '在线用户菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('110', '定时任务', '2', '2', 'job', 'monitor/job/index', '', '1', '0', 'C', '0', '0', 'monitor:job:list', 'job', 'admin', '2025-02-28 16:52:10', '', NUll, '定时任务菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('111', '数据监控', '2', '3', 'druid', 'monitor/druid/index', '', '1', '0', 'C', '0', '0', 'monitor:druid:list', 'druid', 'admin', '2025-02-28 16:52:10', '', NUll, '数据监控菜单', '1');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('112', '服务监控', '2', '4', 'server', 'monitor/server/index', '', '1', '0', 'C', '0', '0', 'monitor:server:list', 'server', 'admin', '2025-02-28 16:52:10', '', NUll, '服务监控菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('113', '缓存监控', '2', '5', 'cache', 'monitor/cache/index', '', '1', '0', 'C', '0', '0', 'monitor:cache:list', 'redis', 'admin', '2025-02-28 16:52:10', '', NUll, '缓存监控菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('114', '缓存列表', '2', '6', 'cacheList', 'monitor/cache/list', '', '1', '0', 'C', '0', '0', 'monitor:cache:list', 'redis-list', 'admin', '2025-02-28 16:52:10', '', NUll, '缓存列表菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('115', '表单构建', '3', '1', 'build', 'tool/build/index', '', '1', '0', 'C', '0', '0', 'tool:build:list', 'build', 'admin', '2025-02-28 16:52:10', '', NUll, '表单构建菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('116', '代码生成', '3', '2', 'gen', 'tool/gen/index', '', '1', '0', 'C', '0', '0', 'tool:gen:list', 'code', 'admin', '2025-02-28 16:52:10', '', NUll, '代码生成菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('117', '系统接口', '3', '3', 'swagger', 'tool/swagger/index', '', '1', '0', 'C', '0', '0', 'tool:swagger:list', 'swagger', 'admin', '2025-02-28 16:52:10', '', NUll, '系统接口菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('500', '操作日志', '108', '1', 'operlog', 'monitor/operlog/index', '', '1', '0', 'C', '0', '0', 'monitor:operlog:list', 'form', 'admin', '2025-02-28 16:52:10', '', NUll, '操作日志菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('501', '登录日志', '108', '2', 'logininfor', 'monitor/logininfor/index', '', '1', '0', 'C', '0', '0', 'monitor:logininfor:list', 'logininfor', 'admin', '2025-02-28 16:52:10', '', NUll, '登录日志菜单', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1000', '用户查询', '100', '1', '', '', '', '1', '0', 'F', '0', '0', 'system:user:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1001', '用户新增', '100', '2', '', '', '', '1', '0', 'F', '0', '0', 'system:user:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1002', '用户修改', '100', '3', '', '', '', '1', '0', 'F', '0', '0', 'system:user:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1003', '用户删除', '100', '4', '', '', '', '1', '0', 'F', '0', '0', 'system:user:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1004', '用户导出', '100', '5', '', '', '', '1', '0', 'F', '0', '0', 'system:user:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1005', '用户导入', '100', '6', '', '', '', '1', '0', 'F', '0', '0', 'system:user:import', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1006', '重置密码', '100', '7', '', '', '', '1', '0', 'F', '0', '0', 'system:user:resetPwd', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1007', '角色查询', '101', '1', '', '', '', '1', '0', 'F', '0', '0', 'system:role:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1008', '角色新增', '101', '2', '', '', '', '1', '0', 'F', '0', '0', 'system:role:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1009', '角色修改', '101', '3', '', '', '', '1', '0', 'F', '0', '0', 'system:role:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1010', '角色删除', '101', '4', '', '', '', '1', '0', 'F', '0', '0', 'system:role:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1011', '角色导出', '101', '5', '', '', '', '1', '0', 'F', '0', '0', 'system:role:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1012', '菜单查询', '102', '1', '', '', '', '1', '0', 'F', '0', '0', 'system:menu:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1013', '菜单新增', '102', '2', '', '', '', '1', '0', 'F', '0', '0', 'system:menu:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1014', '菜单修改', '102', '3', '', '', '', '1', '0', 'F', '0', '0', 'system:menu:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1015', '菜单删除', '102', '4', '', '', '', '1', '0', 'F', '0', '0', 'system:menu:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1016', '部门查询', '103', '1', '', '', '', '1', '0', 'F', '0', '0', 'system:dept:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1017', '部门新增', '103', '2', '', '', '', '1', '0', 'F', '0', '0', 'system:dept:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1018', '部门修改', '103', '3', '', '', '', '1', '0', 'F', '0', '0', 'system:dept:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1019', '部门删除', '103', '4', '', '', '', '1', '0', 'F', '0', '0', 'system:dept:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1020', '岗位查询', '104', '1', '', '', '', '1', '0', 'F', '0', '0', 'system:post:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1021', '岗位新增', '104', '2', '', '', '', '1', '0', 'F', '0', '0', 'system:post:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1022', '岗位修改', '104', '3', '', '', '', '1', '0', 'F', '0', '0', 'system:post:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1023', '岗位删除', '104', '4', '', '', '', '1', '0', 'F', '0', '0', 'system:post:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1024', '岗位导出', '104', '5', '', '', '', '1', '0', 'F', '0', '0', 'system:post:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1025', '字典查询', '105', '1', '#', '', '', '1', '0', 'F', '0', '0', 'system:dict:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1026', '字典新增', '105', '2', '#', '', '', '1', '0', 'F', '0', '0', 'system:dict:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1027', '字典修改', '105', '3', '#', '', '', '1', '0', 'F', '0', '0', 'system:dict:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1028', '字典删除', '105', '4', '#', '', '', '1', '0', 'F', '0', '0', 'system:dict:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1029', '字典导出', '105', '5', '#', '', '', '1', '0', 'F', '0', '0', 'system:dict:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1030', '参数查询', '106', '1', '#', '', '', '1', '0', 'F', '0', '0', 'system:config:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1031', '参数新增', '106', '2', '#', '', '', '1', '0', 'F', '0', '0', 'system:config:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1032', '参数修改', '106', '3', '#', '', '', '1', '0', 'F', '0', '0', 'system:config:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1033', '参数删除', '106', '4', '#', '', '', '1', '0', 'F', '0', '0', 'system:config:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1034', '参数导出', '106', '5', '#', '', '', '1', '0', 'F', '0', '0', 'system:config:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1035', '公告查询', '107', '1', '#', '', '', '1', '0', 'F', '0', '0', 'system:notice:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1036', '公告新增', '107', '2', '#', '', '', '1', '0', 'F', '0', '0', 'system:notice:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1037', '公告修改', '107', '3', '#', '', '', '1', '0', 'F', '0', '0', 'system:notice:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1038', '公告删除', '107', '4', '#', '', '', '1', '0', 'F', '0', '0', 'system:notice:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1039', '操作查询', '500', '1', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:operlog:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1040', '操作删除', '500', '2', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:operlog:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1041', '日志导出', '500', '3', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:operlog:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1042', '登录查询', '501', '1', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:logininfor:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1043', '登录删除', '501', '2', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:logininfor:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1044', '日志导出', '501', '3', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:logininfor:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1045', '账户解锁', '501', '4', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:logininfor:unlock', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1046', '在线查询', '109', '1', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:online:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1047', '批量强退', '109', '2', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:online:batchLogout', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1048', '单条强退', '109', '3', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:online:forceLogout', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1049', '任务查询', '110', '1', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1050', '任务新增', '110', '2', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:add', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1051', '任务修改', '110', '3', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1052', '任务删除', '110', '4', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1053', '状态修改', '110', '5', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:changeStatus', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1054', '任务导出', '110', '6', '#', '', '', '1', '0', 'F', '0', '0', 'monitor:job:export', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1055', '生成查询', '116', '1', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:query', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1056', '生成修改', '116', '2', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:edit', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1057', '生成删除', '116', '3', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:remove', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1058', '导入代码', '116', '4', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:import', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1059', '预览代码', '116', '5', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:preview', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');
INSERT INTO public.sys_menu (menu_id, menu_name, parent_id, order_num, path, component, query, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1060', '生成代码', '116', '6', '#', '', '', '1', '0', 'F', '0', '0', 'tool:gen:code', '#', 'admin', '2025-02-28 16:52:10', '', NUll, '', '0');



--
-- Data for Name: _sys_notice; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_notice
INSERT INTO public.sys_notice (notice_id, notice_title, notice_type, notice_content, status, create_by, create_time, update_by, update_time, del_flag, remark) VALUES ('1', '温馨提醒：2018-07-01 Doing新版本发布啦', '2', '新版本内容', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '0', '');
INSERT INTO public.sys_notice (notice_id, notice_title, notice_type, notice_content, status, create_by, create_time, update_by, update_time, del_flag, remark) VALUES ('2', '维护通知：2018-07-01 Doing系统凌晨维护', '1', '维护内容', '0', 'admin', '2025-02-28 16:52:10', '', NUll, '0', '');



--
-- Data for Name: _sys_oper_log; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_oper_log



--
-- Data for Name: _sys_post; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_post
INSERT INTO public.sys_post (post_id, post_code, post_name, post_sort, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('1', 'ceo', '董事长', '1', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '', '0');
INSERT INTO public.sys_post (post_id, post_code, post_name, post_sort, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('2', 'se', '项目经理', '2', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '', '0');
INSERT INTO public.sys_post (post_id, post_code, post_name, post_sort, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('3', 'hr', '人力资源', '3', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '', '0');
INSERT INTO public.sys_post (post_id, post_code, post_name, post_sort, status, create_by, create_time, update_by, update_time, remark, del_flag) VALUES ('4', 'user', '普通员工', '4', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '', '0');



--
-- Data for Name: _sys_role; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_role
INSERT INTO public.sys_role (role_id, role_name, role_key, role_sort, data_scope, menu_check_strictly, dept_check_strictly, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('1', '超级管理员', 'admin', '1', '1', '1', '1', '0', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '超级管理员');
INSERT INTO public.sys_role (role_id, role_name, role_key, role_sort, data_scope, menu_check_strictly, dept_check_strictly, status, del_flag, create_by, create_time, update_by, update_time, remark) VALUES ('2', '普通角色', 'common', '2', '2', '1', '1', '0', '0', 'admin', '2025-02-28 16:52:10', '', NULl, '普通角色');



--
-- Data for Name: _sys_role_dept; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_role_dept
INSERT INTO public.sys_role_dept (role_id, dept_id) VALUES ('2', '100');
INSERT INTO public.sys_role_dept (role_id, dept_id) VALUES ('2', '101');
INSERT INTO public.sys_role_dept (role_id, dept_id) VALUES ('2', '105');



--
-- Data for Name: _sys_role_menu; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_role_menu
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '2');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '3');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '4');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '100');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '101');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '102');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '103');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '104');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '105');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '106');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '107');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '108');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '109');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '110');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '111');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '112');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '113');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '114');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '115');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '116');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '117');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '500');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '501');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1000');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1001');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1002');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1003');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1004');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1005');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1006');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1007');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1008');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1009');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1010');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1011');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1012');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1013');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1014');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1015');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1016');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1017');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1018');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1019');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1020');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1021');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1022');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1023');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1024');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1025');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1026');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1027');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1028');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1029');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1030');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1031');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1032');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1033');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1034');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1035');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1036');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1037');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1038');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1039');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1040');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1041');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1042');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1043');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1044');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1045');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1046');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1047');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1048');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1049');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1050');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1051');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1052');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1053');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1054');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1055');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1056');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1057');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1058');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1059');
INSERT INTO public.sys_role_menu (role_id, menu_id) VALUES ('2', '1060');



--
-- Data for Name: _sys_upload; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_upload



--
-- Data for Name: _sys_user; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_user
INSERT INTO public.sys_user (user_id, dept_id, user_name, nick_name, user_type, email, phonenumber, sex, password, status, del_flag, login_ip, create_by, create_time, update_by, update_time, remark, avatar, login_date) VALUES ('1', '103', 'admin', 'Doing', '0', 'ry@163.com', '15888888888', '1', '$2b$10$d4Z9Iq.v9J4pjX55I9mzRuPHsOMKLupOqxlb/UfbD9oYsYxd5ezeS', '0', '0', '127.0.0.1', 'admin', '2025-02-28 16:52:10', '', NULL, '管理员', '', NULL);
INSERT INTO public.sys_user (user_id, dept_id, user_name, nick_name, user_type, email, phonenumber, sex, password, status, del_flag, login_ip, create_by, create_time, update_by, update_time, remark, avatar, login_date) VALUES ('2', '105', 'meet', '遇见', '0', 'admin@doing.com', '15666666666', '1', '$2b$10$d4Z9Iq.v9J4pjX55I9mzRuPHsOMKLupOqxlb/UfbD9oYsYxd5ezeS', '0', '0', '127.0.0.1', 'admin', '2025-02-28 16:52:10', '', NULL, '测试员', '', NULL);



--
-- Data for Name: _sys_user_post; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_user_post
INSERT INTO public.sys_user_post (user_id, post_id) VALUES ('1', '1');
INSERT INTO public.sys_user_post (user_id, post_id) VALUES ('2', '2');



--
-- Data for Name: _sys_user_role; Type: TABLE DATA; Schema: public; Owner: rebasedata
--

-- Converted COPY block for table public.sys_user_role
INSERT INTO public.sys_user_role (user_id, role_id) VALUES ('1', '1');
INSERT INTO public.sys_user_role (user_id, role_id) VALUES ('2', '2');



--
-- PostgreSQL database dump complete
--



