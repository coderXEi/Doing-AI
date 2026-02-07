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

--
-- Name: document_share_settings; Type: TABLE; Schema: public; Owner: rebasedata
--

CREATE TABLE IF NOT EXISTS public.document_share_settings (
    document_id uuid NOT NULL,
    is_public boolean NOT NULL DEFAULT false,
    share_scope character varying(20) NOT NULL DEFAULT 'space_all',
    password_hash character varying(255) DEFAULT NULL::character varying,
    password_hint character varying(100) DEFAULT NULL::character varying,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    created_by character varying(64) DEFAULT NULL::character varying,
    CONSTRAINT document_share_settings_pkey PRIMARY KEY (document_id),
    CONSTRAINT document_share_settings_document_fk
      FOREIGN KEY (document_id) REFERENCES public.feat_document(id) ON DELETE CASCADE,
    CONSTRAINT document_share_settings_scope_check
      CHECK (share_scope IN ('space_all', 'public_all'))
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
