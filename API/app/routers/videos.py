from fastapi import APIRouter
from sqlmodel import select

from db import SessionDep
from models import Videos, Comentarios

import random

router = APIRouter(
    prefix="/videos",
    tags=["videos"]
)


@router.get("/")
def get_videos(session: SessionDep):

    return session.exec(
        select(Videos)
    ).all()


@router.get("/{video_id}")
def get_video(
    video_id: int,
    session: SessionDep
):

    video = session.get(
        Videos,
        video_id
    )

    return video


@router.post("/")
def post_video(
    video: Videos,
    session: SessionDep
):

    session.add(video)

    session.commit()

    session.refresh(video)

    return video


@router.get("/{video_id}/comentarios")
def get_comentarios(
    video_id: int,
    session: SessionDep
):

    comentarios = session.exec(
        select(Comentarios).where(
            Comentarios.video_id == video_id
        )
    ).all()

    return comentarios


@router.post("/{video_id}/comentarios")
def post_comentario(
    video_id: int,
    comentario: Comentarios,
    session: SessionDep
):

    comentario.video_id = video_id

    session.add(comentario)

    session.commit()

    session.refresh(comentario)

    return comentario


@router.get("/{video_id}/recomendados")
def get_recomendados(
    video_id: int,
    session: SessionDep
):

    videos = session.exec(
        select(Videos)
    ).all()

    recomendados = [

        video for video in videos

        if video.id != video_id
    ]

    random.shuffle(recomendados)

    return recomendados[:10]

@router.get("/artista/{nombre}")
def get_videos_por_artista(nombre: str, session: SessionDep):
    return session.exec(
        select(Videos).where(Videos.artista == nombre)
    ).all()
