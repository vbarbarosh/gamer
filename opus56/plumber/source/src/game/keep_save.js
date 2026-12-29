const KEY = 'plumber';

// A browser that refuses its storage, as to a page inside somebody's
// viewer, throws already when asked whether there is one; the game goes on.
function keep_save(keep)
{
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(KEY, JSON.stringify(keep));
        }
    }
    catch (error) {
        console.log(`[keep_save] ${error.message}`);
    }
}

export default keep_save;
