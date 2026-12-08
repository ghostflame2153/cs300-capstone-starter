import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useParams, useSearchParams, useNavigate, useLocation } from 'react-router';
import Nav from './Nav.jsx';
import './styles.css';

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

  useEffect(() => {
    setSearch(submittedSearch);
  }, [submittedSearch]);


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
      applySearch('', 'all');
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
    applySearch('', 'all');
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

//Lets you add a new book with a title, author (creator), time, genre, and info!
//Unfortunately, it just says "error adding new book" unless its time. 
function AddBook({ onAddBook, onReset }) {
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
   const [time, setTime] = useState('');
  const [genre, setGenre] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title Missing');
      return;
    }
    if (!creator.trim()) {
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
      creator: creator.trim(),
      time: Number(time),
      genre: genre.trim(),
      info: info.trim(),
    });

    setTitle('');
    setCreator('');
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
        value={creator}
        onChange={(e) => {
          setCreator(e.target.value);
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
      {error && <p style={{ color: 'red' }}>Error adding a new book! </p>}
     {/*{typeof error === 'string' ? error : error.message}*/}
    </form>
  );
}

//Currently unsure if the no books available part is needed, but unless it shows up when it shouldnt i might as well keep it.
//Used for when all books are read, and hide read is applied. Unsure how I like its current functionality in that instance. 
//But good to note.  
function EmptyBooks({ onReset, isSearching, isHidingRead }) {
  return (
    <div style={{ marginTop: '16px' }} role="status">
      <p>{isSearching ? 'No books match the search.' : isHidingRead ? 'All Books are marked as Read': 'No Books Available'}</p>
      <button type="button" onClick={onReset}>
        {isSearching ? 'Clear Search' : isHidingRead ?'Show Read Books':'Refresh Books'}
      </button>
    </div>
  );
}

//Book Open in New Tab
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
        <h3>by {selectedBook.creator}</h3>
        <hr />
        <p>Genre: {selectedBook.genre || 'N/A'}</p>
        <p>Rating: {selectedBook.rating ? `${selectedBook.rating}/5` : 'Not rated!'}</p>
        <p>Read Time: {selectedBook.time || '0'} minutes</p>
        <p>Status:{' '}{String(selectedBook.readState || '').toLowerCase() === 'read' ? 'Read' : 'Unread'}</p>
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

//Error page!

function NotFound({ message = 'Sorry, that page does not exist.' }) {
  return (
    <section>
      <h1 tabIndex={-1}>Page Not Found</h1>
      <p>{message}</p>
      <Link to="/">Back to Home</Link>
    </section>
  );
}

//All about plans plans plans (planpage)

function Plans({ plans, books, onDeletePlan, onSetActivePlan }) {
  return (
    <section className="plansPage">
      <h1 tabIndex={-1}>Current Plans</h1>
      <Link to="/plan-new">
        <button type="button">Create New Plan</button>
      </Link>

      {plans.length === 0 ? (
        <p style={{ marginTop: '16px' }} role="status">
          No reading plans created yet.
        </p>
      ) : (
        <ul className="blist">
          {plans.map((plan) => {
            const planBooks = books.filter((b) =>
              plan.selectedBookIds.includes(b.idNumber)
            );
            const totalMinutes = planBooks.reduce(
              (sum, b) => sum + (Number(b.time) || 0),
              0
            );
            const estimatedDays =
            //For now, this is what plan does. When making my planning I planned for my plans to be simpler. 
            //But this makes sense for now, and if I end up wanting to revert to the original 
            //Simpler plan I can just simplify and remove dailyMinutes and change it into like
            //planMinutes or something, since there was always intended to be a potential difference in how much time allocated
            //And how many minutes each book had. 
              plan.dailyMinutes > 0
                ? Math.ceil(totalMinutes / plan.dailyMinutes)
                : 0;

            return (
              <li key={plan.id} 
              className={plan.isActive ? 'main-plan' : ''} >
              {/* style={{ marginBottom: '16px' }} */}
                 <strong>{plan.name}</strong> {plan.isActive && '(Main Plan)'}
                <p>
                  Goal: {plan.dailyMinutes} mins/day | Total Time: {totalMinutes}{' '}
                  mins (~{estimatedDays} {estimatedDays === 1 ? 'day' : 'days'})
                </p>
                <p>
                  Books ({planBooks.length}):{' '}
                  {planBooks.length > 0
                    ? planBooks.map((b) => b.title).join(', ')
                    : 'None'}
                </p>
                <button
                  type="button"
                  onClick={() => onSetActivePlan(plan.id)}
                >
                  {plan.isActive ? 'Untoggle Main Plan' : 'Set as Main Plan'}
                </button>{' '}
                <button type="button" onClick={() => onDeletePlan(plan.id)}>
                  Delete Plan
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

//New Plan! Sets these, hides read books by default, makes sure it has a name and number of days.
function NewPlan({ books = [], status = 'success', onAddPlan }) {
  const [name, setName] = useState('');
  const [days, setDays] = useState('');
  const [selectedBookIds, setSelectedBookIds] = useState([]);
  const [hideRead, setHideRead] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (status === 'loading' || status === 'error') return null;

  function handleToggleBook(bookIdNumber) {
    setSelectedBookIds((prev) =>
      prev.includes(bookIdNumber)
        ? prev.filter((id) => id !== bookIdNumber)
        : [...prev, bookIdNumber]
    );
    if (error) setError('');
  }
  const visibleBooks = hideRead
    ? books.filter((b) => String(b.readState || '').toLowerCase() !== 'read')
    : books;

  const selectedBooks = books.filter((b) =>
    selectedBookIds.includes(b.idNumber)
  );
  const totalMinutes = selectedBooks.reduce(
    (sum, b) => sum + (Number(b.time) || 0),
    0
  );
  const dailyMinutes =
    Number(days) > 0 ? Math.ceil(totalMinutes / Number(days)) : 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a plan name.');
      return;
    }
    if (!days || Number(days) <= 0) {
      setError('Please enter a number of days greater than 0.');
      return;
    }
    if (selectedBookIds.length === 0) {
      setError('Please select at least one book.');
      return;
    }

    onAddPlan({
      name: name.trim(),
      dailyMinutes,
      days: Number(days),
      selectedBookIds,
    });

    navigate('/plan');
  }

  return (
    <section className="newPlanPage">
      <h1 tabIndex={-1}>Create a New Plan</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '12px' }}>
          <input
            type="text"
            placeholder="Plan Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
          />{' '}
          <input
            type="number"
            placeholder="How many days?"
            min="1"
            value={days}
            onChange={(e) => {
              setDays(e.target.value);
              if (error) setError('');
            }}
          />
        </div>

        <h3>Select Books to Include:</h3>
        {books.length === 0 ? (
          <p>No books available. Add some books first!</p>
        ) : visibleBooks.length ===0 ? (
          <p>All books are marked as read. Uncheck "Hide Read Books" in Books to view them.</p>
        ) : (
          <ul>
            {visibleBooks.map((book) => (
              <li key={book.idNumber}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedBookIds.includes(book.idNumber)}
                    onChange={() => handleToggleBook(book.idNumber)}
                  />{' '}
                  "{book.title}" by {book.creator} ({book.time || 0} mins)
                </label>
              </li>
            ))}
          </ul>
        )}

        <p>
          <strong>Summary:</strong> {selectedBooks.length}{' '}
          {selectedBooks.length === 1 ? 'book' : 'books'} | Total Time:{' '}
          {totalMinutes} mins | Goal: ~{dailyMinutes} mins/day over{' '}
          {Number(days) || 0} {Number(days) === 1 ? 'day' : 'days'}
        </p>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit">Save Plan</button>
      </form>
      <br />
      <Link to="/plan">Back to Plans</Link>
    </section>
  );
}

//Home Page! Relatively simple page, that also highlights main plan!

function Home ({ currentPlan, books = []}) {
  if (!currentPlan ){
  return (
    <section className="home">
    <h1 tabIndex={-1}>Current Plan</h1>
     <p>No Current Plans</p>
    {currentPlan ? (
    <div>{currentPlan} </div> ) : (
      <Link to="/plan-new"> 
      <button type="button">Create Plan</button>
      </Link>
    )}

    </section>
  );
}

  const planBooks = books.filter((b) =>
    currentPlan.selectedBookIds.includes(b.idNumber)
  );
  const totalMinutes = planBooks.reduce(
    (sum, b) => sum + (Number(b.time) || 0),
    0
  );
  const estimatedDays =
    currentPlan.dailyMinutes > 0
      ? Math.ceil(totalMinutes / currentPlan.dailyMinutes)
      : 0;

  return (
    <section className="home">
      <h1 tabIndex={-1}>Current Plan: {currentPlan.name}</h1>
      <p>
        Goal: {currentPlan.dailyMinutes} mins/day | Total: {totalMinutes}{' '}
        mins (~{estimatedDays} {estimatedDays === 1 ? 'day' : 'days'})
      </p>
      <ul>
        {planBooks.map((b) => (
          <li key={b.idNumber}>
            "{b.title}" by {b.creator} ({b.time || 0} mins)
          </li>
        ))}
      </ul>
      <Link to="/plan">View All Plans</Link>
    </section>
  );
}


//AddBook page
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

//Books, the main page.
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
  onUpdateTime,
  onResetBooks,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const submittedSearch = searchParams.get('q') || '';
  const searchType = searchParams.get('type') || 'all';
  const [hideRead, setHideRead] = useState(false);
  const [editingTimeId, setEditingTimeId] = useState(null);
  const [tempTime, setTempTime] = useState('');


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

    return (
      <>
        <button type="button" onClick={() => onToggleInfo(book.idNumber)}>
          {book.showInfo ? 'Hide Info' : 'More Info'}
        </button>{' '}
        <button type="button" onClick={() => onToggleRating(book.idNumber)}>
          {book.showRating ? 'Hide Rating' : 'Rate'}
        </button>{' '}
         {editingTimeId === book.idNumber ? (
          <input
            type="number"
            min="0"
            value={tempTime}
            autoFocus
            style={{ width: '50px' }}
            onChange={(e) => setTempTime(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (tempTime !== '' && Number(tempTime) >= 0) {
                  onUpdateTime(book.idNumber, Number(tempTime));
                }
                setEditingTimeId(null);
              } else if (e.key === 'Escape') {
                setEditingTimeId(null);
              }
            }}
            onBlur={() => setEditingTimeId(null)}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingTimeId(book.idNumber);
              setTempTime(book.time != null ? String(book.time) : '0');
            }}
          >
            Time
          </button>
        )}{' '}
        <button type="button" onClick={() => onToggleReadState(book.idNumber)}>
          {isRead ? 'Read' : 'Unread'}
        </button>{' '}
        <BookFocus book={book} />
        {book.idNumber > 8 && (
          <>
            {' '}
            <button type="button" onClick={() => onDeleteBook(book.idNumber)}>
              Delete Book
            </button>
          </>
        )}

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
  //readState helps being that filter
  const baseBooks = books;
  const visibleBooks = hideRead
  ? baseBooks.filter((book) => String(book.readState || '').toLowerCase() !=='read')
  :baseBooks;

  const searchBooks = visibleBooks.filter((book) => {
    const query = submittedSearch.toLowerCase().trim();
    if (!query) return true;
    if (searchType === 'title') return book.title.toLowerCase().includes(query);
    if (searchType === 'author') return book.creator.toLowerCase().includes(query);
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
        Reset Books
      </button>
      {books.length === 0 ? (
        <EmptyBooks
          onReset={() => {
            onResetBooks();
            handleApplySearch('', 'all');
            setHideRead(false);
          }}
          isSearching={false}
          isHidingRead={false}
        />
      ) : visibleBooks.length === 0 ? (
        <EmptyBooks
          onReset={() => setHideRead(false)}
          isSearching={false}
          isHidingRead={true}
        />
      ) : searchBooks.length === 0 ? (
        <EmptyBooks
          onReset={() => handleApplySearch('', 'all')}
          isSearching={true}
          isHidingRead={false}
        />
      ) : (
        <ul className="blist">
          {searchBooks.map((book) => (
            <li key={book.idNumber}>
              #{bookId(book)}- "{book.title}" by {book.creator}{' '}
              <br />
              {bookButtons(book)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

//My main component
export default function App() {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [plans, setPlans] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.getItem === 'function'
    ) {
      const savedPlans = window.localStorage.getItem('myPlans');
      return savedPlans ? JSON.parse(savedPlans) : [];
    }
    return [];
  });
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.setItem === 'function'
    ) {
      window.localStorage.setItem('myPlans', JSON.stringify(plans));
    }
  }, [plans]);

  const currentPlan = plans.find((p) => p.isActive) || null;

  function handleAddPlan(newPlanInput) {
    const hasMainPlan = plans.some((p) => p.isActive);
    const newPlan = {
      id: Date.now(),
      name: newPlanInput.name,
      dailyMinutes: Number(newPlanInput.dailyMinutes),
      selectedBookIds: newPlanInput.selectedBookIds,
      isActive: !hasMainPlan,
    };
     setPlans((prev) => [newPlan, ...prev]);
  }

  function handleDeletePlan(planId) {
    setPlans((prev) => prev.filter((p) => p.id !== planId));
  }

  function handleSetActivePlan(planId) {
    const targetPlan = plans.find((p) => p.id === planId);
    if (!targetPlan) return;
     if (targetPlan.isActive) {
      setPlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, isActive: false } : p))
      );
      return;
    }
    const hasAnotherMain = plans.some((p) => p.isActive && p.id !== planId);
    if (hasAnotherMain) {
      window.alert(
        'There can only be one main plan, please untoggle another main plan to set a new one!'
      );
      return;
    }
    setPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, isActive: true } : p))
    );
  }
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
       readState: book.readState || 'unread',
       time: Number(book.time) || 20,
       //Alternate way of doing this is to set it as empty, and then make plans unable to add books with less than 1 as their time but for now this will work.  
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
      creator: newBookInput.creator,
      time: newBookInput.time,
      readState: 'Unread',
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
  function bookUpdateTime(idToUpdate, newTime) {
    setBooks((prev) =>
      prev.map((book) =>
        book.idNumber === idToUpdate ? { ...book, time: Number(newTime) } : book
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
          element={<Home currentPlan={currentPlan} books={books}/>} 
          />

          <Route path="/plan"
         element={ <Plans
           plans={plans}
            books={books}
            onDeletePlan={handleDeletePlan}
            onSetActivePlan={handleSetActivePlan}
            /> }
            />
            <Route path="/plan-new"
            element={ <NewPlan
            books={books}
            status={status}
            onAddPlan={handleAddPlan}
            />
            } 
            />
          <Route path="/books"
            element={ <Books
                books={books}
                status={status}
                onAddBook={bookAdd}
                onDeleteBook={bookManage}
                onToggleInfo={toggleInfo}
                onToggleRating={toggleRating}
                onToggleReadState={toggleReadState}
                onRateBook={bookRate}
                onUpdateTime={bookUpdateTime}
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