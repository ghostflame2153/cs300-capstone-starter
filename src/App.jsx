import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useParams, useSearchParams, useNavigate, useLocation } from 'react-router';
import Nav from './Nav.jsx';
import './styles.css';

//lets me use book.idNumber to ge the version of the ids without books-
//In conjunction with line 14
//import rawBooks from '../public/data/books.json';
//const initialBooks = rawBooks.map((book) => ({
 // ...book,
 // idNumber: Number(book.id.replace('books-', ''))
//}));



//Route manager, but also has some for bookId
function RouteManager({ books = [], status = 'success' }) {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const titles = {
      '/': 'Home | BookPlanner',
      '/plan': 'Current Plans | BookPlanner',
      '/plan-new': 'Creating Plan | BookPlanner',
      '/books' : 'Current Books | BookPlanner',
      '/books-new' : 'Adding Book | BookPlanner',
      '/search' : 'Search | BookPlanner'
    };

    let pageTitle = titles[pathname];

    if (!pageTitle && pathname.startsWith('/books/')) {
      if (status === 'loading') {
        pageTitle = 'Loading Book... | Book';
      } else {
        const id = pathname.split('/')[2];
        const book = books.find((b) => String(b.idNumber) === String(id));
        pageTitle = book ? `${book.title} | BookPlanner` : 'Book Not Found | BookPlanner';
      }
    }

    //thought of trying the same for plans, but I dont think currently I want there to be a plan-id page. Maybe in future. 
    //
    //if (!pageTitle && pathname.startsWith('/plan/')) {
     // if (status === 'loading') {
      //  pageTitle = 'Loading Plan... | BookPlanner'
      //}
   // }
    document.title = pageTitle || 'Page Not Found | BookPlanner';

   if (isFirstRender.current) {
   isFirstRender.current = false;
     return;
    }

    const heading = document.querySelector('main h1');
    if (heading) {
      heading.focus();
    }
  }, [pathname, books, status]);

  return null;
}



//Search: A searchbar on all pages, which will open a new tab of /books with the search filters applied
function SearchBar({ submittedSearch: propSearch, onSearch }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const submittedSearch = propSearch ?? (searchParams.get('q') || '');
  const { pathname } = useLocation();
  const [search, setSearch] = useState(submittedSearch);

  function applySearch(query, type) {
    if (onSearch) {
      onSearch(query, type);
    } else if (!query) {
      setSearchParams({});
    } else {
      setSearchParams({ q: query, type });
    }
  }
  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!search.trim()) {
      onSearch('', 'all');
      return;
    }

    const choice = window.prompt(
      'Choose the type you would like to search: Title, Author, Genre, or Length!'
    );

    if (choice === null) return;

    const formattedWindow = choice.toLowerCase().trim();
    const validType = ['title', 'author', 'genre', 'length'];

    if (!validType.includes(formattedWindow)) {
      alert('Sorry, please try again (invalid)');
      return;
    }

    //If its books, doesnt open in new tab.
    if (pathname === '/books') {
      applySearch(search.trim(), formattedWindow);
      setSearch('');
      return;
    }

    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;

    const params = new URLSearchParams({
      q: search.trim(),
      type: formattedWindow,
    });

    const newTabUrl = `${window.location.origin}${base}books?${params.toString()}`;
    window.open(newTabUrl, '_blank');
    setSearch('');
  }

  function handleClearSearch() {
    setSearch('');
    onSearch('', 'all');
  }

  return (
    <div className="searchBox">
      <form onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by title, author, genre, or length!"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Submit</button>
        {submittedSearch && (
          <button type="button" onClick={handleClearSearch}>
            Clear
          </button>
        )}
      </form>
    </div>
  );
}

function AddBook({ onAddBook, onReset }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
   const [time, setTime] = useState('');
  const [genre, setGenre] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const navigate=useNavigate;

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title Missing');
      return;
    }
    if (!author.trim()) {
      setError('Author Missing');
      return;
    }
    if (!time) {
      setError('Time Missing');
      return;
    }
    setError('');

    onAddBook({
      title: title.trim(),
      author: author.trim(),
      time: Number(time),
      genre: genre.trim(),
      info: info.trim(),
    });

    setTitle('');
    setAuthor('');
    setTime('');
    setGenre('');
    setInfo('');
  }

   return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Author"
        value={author}
        onChange={(e) => {
          setAuthor(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="number"
        placeholder="Time (Mins)"
        value={time}
        onChange={(e) => {
          setTime(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Genre(optional)"
        value={genre}
        onChange={(e) => {
          setGenre(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Additional Info (optional)"
        value={info}
        onChange={(e) => {
          setInfo(e.target.value);
          if (error) setError('');
        }}
      />
      <button type="submit">Add New Book</button>{' '}
      {error && <p style={{ color: 'red' }}>Error adding a new book!</p>}
    </form>
  );
}
//Currently unsure if the no books available part is needed, but unless it shows up when it shouldnt i might as well keep it. 
function EmptyBooks({ onReset, isSearching }) {
  return (
    <div style={{ marginTop: '16px' }} role="status">
      <p>{isSearching ? 'No books match the search.' : 'No Books Available'}</p>
      <button type="button" onClick={onReset}>
        {isSearching ? 'Clear Search' : 'Refresh Books'}
      </button>
    </div>
  );
}


function BookFocus({ book, books = [], status = 'success', isFocus = false }) {
  const { id } = useParams();

  if (isFocus) {
    if (status === 'loading' || status === 'error') return null;

    const selectedBook = books.find((b) => String(b.idNumber) === String(id)) ;

    if (!selectedBook) {
      return (
        <div className="bookFocustab">
          <h1 tabIndex={-1}>Book not found</h1>
          <p>Book #{id} could not be found.</p>
          <button type="button" onClick={() => window.close()}>
            Close Tab
          </button>{' '}
        </div>
      );
    }

    return (
      <div className="bookFocustab">
        <h1 tabIndex={-1}>{selectedBook.title}</h1>
        <h3>by {selectedBook.author}</h3>
        <hr />
        <p>Genre: {selectedBook.genre || 'N/A'}</p>
        <p>Rating: {selectedBook.rating ? `${selectedBook.rating}/5` : 'Not rated!'}</p>
        <p>Additional Info: {selectedBook.info || 'N/A'}</p>
        <button type="button" onClick={() => window.close()}>
          Close Tab
        </button>{' '}
      </div>
    );
  }

  function handleOpenNewTab() {
    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const newTab = `${window.location.origin}${base}books/${book.idNumber}`;
    window.open(newTab, '_blank');
  }

  return (
    <button type="button" onClick={handleOpenNewTab}>
      Open in New Tab
    </button>
  );
}

function NotFound({ message = 'Sorry, that page does not exist.' }) {
  return (
    <section>
      <h1 tabIndex={-1}>Page Not Found</h1>
      <p>{message}</p>
      <Link to="/">Back to Home</Link>
    </section>
  );
}
function Home ({ currentPlan}) {
  return (
    <section className="home">
    <h1 tabIndex={-1}>Current Plan</h1>
    {currentPlan ? (
    <div>{currentPlan} </div> ) : (
      <Link to="/plan-new"> 
      <button type="button">Create Plan</button>
      </Link>
    )}
    </section>
  );
}
function AddBookPage ({ onAddBook, onReset }) {
  const navigate = useNavigate();

  function handleAdd(newBookInput){
    onAddBook(newBookInput);
    navigate('/books');
  }
  return (
    <section>
      <h1 tabIndex={-1}>Add a New Book</h1>
      <AddBook onAddBook={handleAdd} onReset={onReset} />
      <br />
      <Link to="/books">Back to Books</Link>
    </section>
  );

}


function Books ({
  books,
  status,
  onAddBook,
  onDeleteBook,
  onToggleInfo,
  onToggleStatus,
  onToggleRating,
  onToggleReadState,
  onRateBook,
  onResetBooks,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const submittedSearch = searchParams.get('q') || '';
  const searchType = searchParams.get('type') || 'all';
  const [hideRead, setHideRead] = useState(false);

  if (status === 'loading' || status === 'error') return null;
  function handleApplySearch(query, type) {
    if (!query){
      setSearchParams({});
  } else {
    setSearchParams({q: query, type});
  }
  }

  function displayRate(dRate) {
    return dRate === null ? 'There is no rating' : `Rating: ${dRate}/5`;
  }

  function bookId(book) {
    return book.idNumber;
  }

  function bookButtons(book) {
    const isRead = String(book.readState || '').toLowerCase() === 'read';
    if (book.idNumber <= 8) return (
    <> 
   
        
        <button type="button" onClick={() => onToggleInfo(book.idNumber)}>
          {book.showInfo ? 'Hide Info' : 'More Info'}
        </button>{' '}
        <button type="button" onClick={() => onToggleRating(book.idNumber)}>
          {book.showRating ? 'Hide Rating' : 'Rate'}
        </button>{' '}
        <button type="button" onClick={() => onToggleReadState(book.idNumber)}>
          {isRead ? 'Read' : 'Unread'}
        </button>{' '}
        <BookFocus book={book} />

        {book.showRating && (
          <span style={{ marginLeft: '8px' }}>
            {displayRate(book.rating)}{' '}
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onRateBook(book.idNumber, num)}
              >
                {num}
              </button>
            ))}
          </span>
        )}

        {book.showInfo && (
          <div style={{ marginTop: '4px' }}>
            <p>Genre: {book.genre || 'None'}</p>
            <p>Info: {book.info || 'None'}</p>
            <p>Rating: {book.rating ? `${book.rating}/5` : 'None'}</p>
          </div>
        )}
      </>
    );
  
    return (
      <>
      
        <button type="button" onClick={() => onDeleteBook(book.idNumber)}>
          Delete Book
        </button>{' '}
        <button type="button" onClick={() => onToggleReadState(book.idNumber)}>
          {isRead ? 'Mark Unread' : 'Mark Read'}
        </button>{' '}
        <button type="button" onClick={() => onToggleRating(book.idNumber)}>
          {book.showRating ? 'Hide Rating' : 'Rate'}
        </button>{' '}
        <button type="button" onClick={() => onToggleInfo(book.idNumber)}>
          {book.showInfo ? 'Hide Info' : 'More Info'}
        </button>{' '}
        <BookFocus book={book} />

        {book.showRating && (
          <span style={{ marginLeft: '8px' }}>
            {displayRate(book.rating)}{' '}
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onRateBook(book.idNumber, num)}
              >
                {num}
              </button>
            ))}
          </span>
        )}

        {book.showInfo && (
          <div style={{ marginTop: '4px' }}>
            <p>Genre: {book.genre || 'None'}</p>
            <p>Info: {book.info || 'None'}</p>
            <p>Rating: {book.rating ? `${book.rating}/5` : 'None'}</p>
          </div>
        )}
      </>
    );
  }

  //Visible Books shouldnt exist herethe same way it does in the others, so its used as an extra filter. 
  //I am adding a "read" filter at some point, which should be a better version of this for this project. 
  const baseBooks = books;
  const visibleBooks = hideRead
  ? baseBooks.filter((book) => String(book.readState || '').toLowerCase() !=='read')
  :baseBooks;

  const searchBooks = visibleBooks.filter((book) => {
    const query = submittedSearch.toLowerCase().trim();
    if (!query) return true;
    if (searchType === 'title') return book.title.toLowerCase().includes(query);
    if (searchType === 'author') return book.author.toLowerCase().includes(query);
    if (searchType === 'genre') return (book.genre || '').toLowerCase().includes(query);
    if (searchType === 'length') return book.time != null && String(book.time).includes(query);
    return true;
  });
  return (
    <>

      <label style={{ display: 'inline-block', margin: '8px 0' }}>
        <input
          type="checkbox"
          checked={hideRead}
          onChange={(e) => setHideRead(e.target.checked)}
        />{' '}
        Hide Read Books
      </label>

      <h1 tabIndex={-1}>My Books: </h1>
      <Link to="/books-new">
        <button type="button">Add New Book</button>
        </Link>{''}
         <button type="button" onClick={()=>{
          onResetBooks();
          setHideRead(false);
          handleApplySearch('','all');
          }}>
        Refresh Books
      </button>

      {visibleBooks.length === 0 ? (
        <EmptyBooks
          onReset={() => {
            onResetBooks();
            handleApplySearch('', 'all');
            setHideRead(false);
          }}
          isSearching={false}
        />
      ) : searchBooks.length === 0 ? (
        <EmptyBooks
          onReset={() => handleApplySearch('', 'all')}
          isSearching={true}
        />
      ) : (
        <ul>
          {searchBooks.map((book) => (
            <li key={book.idNumber}>
              #{bookId(book)}- "{book.title}" by {book.author}{' '}
              <br />
              {bookButtons(book)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  //Temp so I can test the site 
const [currentPlan, setCurrentPlan] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMsg('');

    async function loadBooks() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/books.json`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        const rawData = await response.json();
        const data = rawData.map((book) => ({
        ...book,
       idNumber: Number(String(book.id).replace('books-', '')),
        }));

        const hasStorage =
          typeof window !== 'undefined' &&
          typeof window.localStorage?.getItem === 'function';
        const savedBooks = hasStorage ? window.localStorage.getItem('myBooks') : null;
        const finalBooks = savedBooks ? JSON.parse(savedBooks) : data;

        setBooks(finalBooks);
        setStatus(finalBooks.length === 0 ? 'empty' : 'success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setErrorMsg(err.message || 'Failed to load books.');
        setStatus('error');
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [retryCount]);

  useEffect(() => {
    if (status === 'loading' || status === 'error') return;
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.setItem === 'function'
    ) {
      window.localStorage.setItem('myBooks', JSON.stringify(books));
    }
  }, [books, status]);

  function bookAdd(newBookInput) {
    const nextNumber =
    //nextNumber helps make sure that new books include the books- in their id.
      books.length > 0 ? Math.max(...books.map((b) => Number(b.idNumber) || 0)) + 1: 1;

      const bookIdCreator = `books-${String(nextNumber).padStart(2, '0')}`;


    const newBook = {
      id: bookIdCreator,
      idNumber: nextNumber,
      title: newBookInput.title,
      author: newBookInput.author,
      time: newBookInput.time,
      readState: 'unread',
      rating: null,
      showRating: false,
      showInfo: false,
      info: newBookInput.info,
      genre: newBookInput.genre,
    };

    setBooks((prev) => [...prev, newBook]);
    setStatus('success');
  }

  function bookManage(idToRemove) {
    if (idToRemove <= 8) return;
    const isConfirmed = window.confirm('Are you sure?');
    if (!isConfirmed) return;
    setBooks((prev) => prev.filter((book) => book.idNumber !== idToRemove));
  }

  function handleResetBooks() {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.removeItem === 'function'
    ) {
      window.localStorage.removeItem('myBooks');
    }
    setRetryCount((c) => c + 1);
  }

  function toggleInfo(idToToggle) {
    setBooks((prev) =>
      prev.map((book) =>
        book.idNumber === idToToggle ? { ...book, showInfo: !book.showInfo } : book
      )
    );
  }
function toggleReadState(idToToggle) {
  setBooks((prev) =>
    prev.map((book) => book.idNumber === idToToggle
        ? {...book,readState:String(book.readState || '').toLowerCase() === 'read' ? 'unread' : 'read',  } : book
    )
  );
}
  function toggleRating(idToToggle) {
    setBooks((prev) =>
      prev.map((book) =>
        book.idNumber === idToToggle ? { ...book, showRating: !book.showRating } : book
      )
    );
  }

  function bookRate(rate, newRate) {
    setBooks((prev) =>
      prev.map((book) =>
        book.idNumber === rate ? { ...book, rating: newRate, showRating: false } : book
      )
    );
  }

  return (
    <>
      <RouteManager books={books} status={status} />
      <Nav />
      <SearchBar />
      <main>
        {status === 'loading' && <p role="status">Loading books...</p>}
        {status === 'error' && (
          <div role="alert">
            <p>Error loading books: {errorMsg}</p>
            <button type="button" onClick={() => setRetryCount((c) => c + 1)}>
              Retry
            </button>
          </div>
        )}

        <Routes>
          <Route 
          path="/"
          element={<Home currentPlan={currentPlan} />} />
          <Route
            path="/books"
            element={
              <Books
                books={books}
                status={status}
                onAddBook={bookAdd}
                onDeleteBook={bookManage}
                onToggleInfo={toggleInfo}
                onToggleRating={toggleRating}
                onToggleReadState={toggleReadState}
                onRateBook={bookRate}
                onResetBooks={handleResetBooks}
              />
            }
          />
          <Route
            path="/books/:id"
            element={<BookFocus books={books} status={status} isFocus={true} />}
          />
          <Route path="/books-new" element={<AddBookPage onAddBook={bookAdd} onReset={handleResetBooks} />}/>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}