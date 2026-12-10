--
-- PostgreSQL database dump
--

\restrict R9UDOrd50HjDzdbsoD2Q4oxGLPSdVY4unTodk6ggTqyfDhSD7QeHrSQN2ssUtJL

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

-- Started on 2026-12-10 11:55:32

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 2 (class 3079 OID 16407)
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- TOC entry 4993 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 227 (class 1259 OID 16430)
-- Name: places; Type: TABLE; Schema: public; Owner: root
--

CREATE TABLE public.places (
    place_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name text NOT NULL,
    categories text NOT NULL,
    inside uuid,
    tags text NOT NULL,
    image text,
    owner uuid NOT NULL,
    deskripsi text,
    lat double precision,
    long double precision,
    alamat text,
    parkir_api text
);


ALTER TABLE public.places OWNER TO root;

--
-- TOC entry 228 (class 1259 OID 16444)
-- Name: reviews; Type: TABLE; Schema: public; Owner: root
--

CREATE TABLE public.reviews (
    review_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    place_id uuid NOT NULL,
    title text,
    content text,
    rating smallint DEFAULT 0 NOT NULL
);


ALTER TABLE public.reviews OWNER TO root;

--
-- TOC entry 226 (class 1259 OID 16418)
-- Name: users; Type: TABLE; Schema: public; Owner: root
--

CREATE TABLE public.users (
    user_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    username text,
    email text NOT NULL,
    password text NOT NULL,
    logged_out timestamp with time zone
);


ALTER TABLE public.users OWNER TO root;

--
-- TOC entry 4986 (class 0 OID 16430)
-- Dependencies: 227
-- Data for Name: places; Type: TABLE DATA; Schema: public; Owner: root
--

COPY public.places (place_id, name, categories, inside, tags, image, owner, deskripsi, lat, long, alamat, parkir_api) FROM stdin;
\.


--
-- TOC entry 4987 (class 0 OID 16444)
-- Dependencies: 228
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: root
--

COPY public.reviews (review_id, user_id, place_id, title, content, rating) FROM stdin;
\.


--
-- TOC entry 4985 (class 0 OID 16418)
-- Dependencies: 226
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: root
--

COPY public.users (user_id, username, email, password, logged_out) FROM stdin;
\.


--
-- TOC entry 4828 (class 2606 OID 16443)
-- Name: places places_pkey; Type: CONSTRAINT; Schema: public; Owner: root
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_pkey PRIMARY KEY (place_id, tags);


--
-- TOC entry 4830 (class 2606 OID 16456)
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: root
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (review_id);


--
-- TOC entry 4823 (class 2606 OID 16462)
-- Name: users uid_unique; Type: CONSTRAINT; Schema: public; Owner: root
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uid_unique UNIQUE (user_id);


--
-- TOC entry 4825 (class 2606 OID 16459)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: root
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id, email);


--
-- TOC entry 4826 (class 1259 OID 16468)
-- Name: fki_fk_places_users; Type: INDEX; Schema: public; Owner: root
--

CREATE INDEX fki_fk_places_users ON public.places USING btree (owner);


--
-- TOC entry 4831 (class 2606 OID 16463)
-- Name: places fk_places_users; Type: FK CONSTRAINT; Schema: public; Owner: root
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT fk_places_users FOREIGN KEY (owner) REFERENCES public.users(user_id) NOT VALID;


-- Completed on 2026-12-10 11:55:41

--
-- PostgreSQL database dump complete
--

\unrestrict R9UDOrd50HjDzdbsoD2Q4oxGLPSdVY4unTodk6ggTqyfDhSD7QeHrSQN2ssUtJL

