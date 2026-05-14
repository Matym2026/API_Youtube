from sqlmodel import Field, SQLModel

class Videos(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    source: str  
    titulo: str
    es_publico: bool
    artista: str
    portada: str | None = None 

class VideosCreate(SQLModel):
    titulo: str
    source: str
    es_publico: bool
    

class Comentarios(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    texto: str
    video_id: int | None = Field(default=None, foreign_key="videos.id")